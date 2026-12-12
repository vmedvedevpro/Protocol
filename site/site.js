// Shared by every page of the site, loaded at the end of <body>.

// The footer's language links (data-lang) remember the visitor's choice, so
// the English landing page stops sending a Russian browser to ru/ once the
// visitor picked English, and starts again once they pick Russian. The key
// is namespaced: every Pages site of this account shares the origin, and so
// its storage. Storage can be off (private windows); the links still work.
document.querySelectorAll('a[data-lang]').forEach((link) => {
    link.addEventListener('click', () => {
        try {
            localStorage.setItem('protocol.lang', link.dataset.lang);
        } catch {}
    });
});

// The landing pages' Download button: one .get block per system, and the
// script shows the visitor's instead of the generic one. It runs right after
// the markup it changes, so the generic button rarely shows first. An iPad
// asks for the desktop site and names itself Macintosh; touch gives it away.
// Android names Linux, so phones are checked first. Protocol has no phone
// app, so a phone or tablet gets no button at all.
(() => {
    const generic = document.querySelector('.get[data-os="other"]');
    if (!generic) return;

    const ua = navigator.userAgent;
    const ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const os = /Android|iPhone|iPad|iPod/.test(ua) || ipad ? 'mobile'
        : /Windows/.test(ua) ? 'windows'
        : /Macintosh/.test(ua) ? 'mac'
        : /Linux/.test(ua) && !/CrOS/.test(ua) ? 'linux'
        : null;
    if (os === 'mobile') {
        generic.hidden = true;
        return;
    }
    const block = document.querySelector(`.get[data-os="${os}"]`);
    if (!block) return;
    block.hidden = false;
    generic.hidden = true;

    // The deb's name carries the version, so its link asks GitHub for the
    // latest release's deb; until the answer comes, or if it fails, the link
    // opens the release page.
    if (os !== 'linux') return;
    fetch('https://api.github.com/repos/vmedvedevpro/Protocol/releases/latest')
        .then((response) => response.ok ? response.json() : null)
        .then((release) => {
            const deb = release?.assets.find((asset) => asset.name.endsWith('_amd64.deb'));
            if (deb) document.getElementById('deb').href = deb.browser_download_url;
        })
        .catch(() => {});
})();
