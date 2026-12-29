<?php

namespace Tests\Feature;

use App\Models\Family;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class LinkPreviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_app_has_its_own_preview(): void
    {
        $this->assertPreview($this->tagsOf(route('home')), 'og/blokpuzzel.png', route('home'));
        $this->assertPreview($this->tagsOf(route('play')), 'og/blokpuzzel.png', route('home'));
    }

    #[TestWith(['VOSPETZON'])]
    #[TestWith(['VOSBEDZON'])]
    public function test_a_shared_link_invites_without_giving_the_code_away(string $code): void
    {
        Family::factory()->create(['name' => 'Familie Jensen', 'code' => 'VOSPETZON']);

        $tags = $this->tagsOf(route('family.link', $code));

        $this->assertPreview($tags, 'og/doe-mee.png', route('family.join'));

        $content = implode(' ', $tags);
        $this->assertStringNotContainsStringIgnoringCase($code, $content);
        $this->assertStringNotContainsString('Jensen', $content);
    }

    #[TestWith(['en', 'en_GB', 'Join in with Blokpuzzel'])]
    #[TestWith(['de', 'de_DE', 'Mach mit bei Blokpuzzel'])]
    public function test_the_preview_follows_the_language_and_falls_back_to_the_dutch_picture(string $locale, string $ogLocale, string $title): void
    {
        $this->withHeader('Accept-Language', $locale);

        $tags = $this->tagsOf(route('family.join'));

        $this->assertSame($ogLocale, $tags['og:locale']);
        $this->assertSame($title, $tags['og:title']);
        $image = file_exists(public_path("og/{$locale}/doe-mee.png")) ? "og/{$locale}/doe-mee.png" : 'og/doe-mee.png';
        $this->assertPreview($tags, $image, route('family.join'));
    }

    /**
     * @param  array<string, string>  $tags
     */
    private function assertPreview(array $tags, string $image, string $url): void
    {
        $this->assertSame(url($image), $tags['og:image']);
        $this->assertStringStartsWith('http', $tags['og:image']);
        $this->assertSame([1200, 630], array_slice((array) getimagesize(public_path($image)), 0, 2));
        $this->assertSame($url, $tags['og:url']);
        $this->assertSame($tags['description'], $tags['og:description']);
        $this->assertSame('summary_large_image', $tags['twitter:card']);
        $this->assertNotEmpty($tags['og:title']);
    }

    /**
     * The meta tags as a link preview sees them: after the redirects, without running JavaScript.
     *
     * @return array<string, string>
     */
    private function tagsOf(string $url): array
    {
        $html = (string) $this->followingRedirects()->get($url)->assertOk()->getContent();

        preg_match_all('/<meta (?:name|property)="([^"]+)" content="([^"]*)">/', $html, $matches);
        $this->assertSame(array_unique($matches[1]), $matches[1]);

        return array_combine($matches[1], array_map(html_entity_decode(...), $matches[2]));
    }
}
