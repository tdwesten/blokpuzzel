/** Without internet a link goes on as an ordinary one, so the service worker can show its page. */
export const whenOffline = (url: string) => (): false | undefined => {
    if (navigator.serviceWorker?.controller) {
        window.location.assign(url);

        return false;
    }

    return undefined;
};
