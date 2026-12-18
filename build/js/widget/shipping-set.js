document.addEventListener('DOMContentLoaded', function () {
    const shippingForm = document.querySelector('.payment__delivery');
    if (!shippingForm) return;

    // Choosing a shipping method reloads the page (the radios submit the form on
    // change), which drops the keyboard focus. After a keyboard selection the
    // focus goes back to the selected method, so the arrow keys keep working.
    const focusKey = 'o3-theme:shipping-set-focus';
    const focusTtl = 10000;
    let keyboardUsed = false;

    shippingForm.addEventListener('keydown', function () {
        keyboardUsed = true;
    });

    shippingForm.addEventListener('pointerdown', function () {
        keyboardUsed = false;
    });

    shippingForm.addEventListener('change', function (e) {
        if (keyboardUsed && e.target && e.target.name === 'sShipSet') {
            try {
                sessionStorage.setItem(focusKey, String(Date.now()));
            } catch (error) {
                // Storage disabled: the focus is not restored, the selection still works.
            }
        }
    });

    let selectedAt = null;
    try {
        selectedAt = sessionStorage.getItem(focusKey);
        sessionStorage.removeItem(focusKey);
    } catch (error) {
        return;
    }

    // Only right after the reload: a selection whose submit ended elsewhere must
    // not move the focus on a later visit.
    if (selectedAt && Date.now() - Number(selectedAt) < focusTtl) {
        const selected = shippingForm.querySelector('input[name="sShipSet"]:checked');
        if (selected) {
            selected.focus();
        }
    }
});
