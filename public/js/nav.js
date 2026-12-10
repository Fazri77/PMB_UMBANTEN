const navDropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));

function closeAllDropdowns(exceptDropdown = null) {
    navDropdowns.forEach(dropdown => {
        if (dropdown !== exceptDropdown) {
            dropdown.open = false;
        }
    });
}

navDropdowns.forEach(dropdown => {
    const summary = dropdown.querySelector('summary');

    dropdown.addEventListener('toggle', () => {
        if (dropdown.open) {
            closeAllDropdowns(dropdown);
        }
    });

    dropdown.querySelectorAll('.nav-dropdown-menu a').forEach(link => {
        link.addEventListener('click', () => {
            dropdown.open = false;
        });
    });

    dropdown.addEventListener('keydown', event => {
        if (event.key === 'Escape' && dropdown.open) {
            event.stopPropagation();
            dropdown.open = false;
            if (summary) summary.focus();
        }
    });
});

document.addEventListener('click', event => {
    navDropdowns.forEach(dropdown => {
        if (dropdown.open && !dropdown.contains(event.target)) {
            dropdown.open = false;
        }
    });
});
