function updateTime(now = new Date()) {
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const timeString = `${hours}:${minutes}:${seconds}`;
    document.getElementById('time').textContent = timeString;

    const year = String(now.getFullYear()).padStart(4, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekday = weekdays[now.getDay()];

    const dateString = `${year}-${month}-${day} ${weekday}`;
    document.getElementById('date').textContent = dateString;
}

function initClock() {
    let timer;

    function refresh() {
        clearTimeout(timer);
        const now = new Date();
        updateTime(now);
        // Align each tick with the next local second, even after a delayed callback.
        timer = setTimeout(refresh, 1000 - now.getMilliseconds());
    }

    refresh();
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refresh();
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted) refresh();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initClock);
} else {
    initClock();
}
