document.addEventListener('DOMContentLoaded', function() {
    function checkboxListener(checkboxId, inputName) {
        const checkbox = document.getElementById(checkboxId);
        if (checkbox) {
            // The order form sends the hidden fields, not the checkbox; keep them in sync.
            const syncInputFields = function() {
                const inputFields = document.querySelectorAll(`input[name="${inputName}"]`);
                inputFields.forEach(function(inputField) {
                    if (inputField !== checkbox) {
                        inputField.value = checkbox.checked ? '1' : '0';
                    }
                });
            };

            // Consent is given on this page view. The template keeps the browser from
            // restoring a tick on Back (autocomplete="off"), but Safari and Firefox
            // restore a hidden field's script-set value; syncing now resets it to the
            // unticked box. A page restored from the back/forward cache is unticked
            // here, as a reload does.
            syncInputFields();
            checkbox.addEventListener('change', syncInputFields);
            window.addEventListener('pageshow', function(event) {
                if (event.persisted) {
                    checkbox.checked = false;
                    syncInputFields();
                }
            });
        }
    }

    checkboxListener('checkAgbTop', 'ord_agb');
    checkboxListener('oxdownloadableproductsagreement', 'oxdownloadableproductsagreement');
    checkboxListener('oxserviceproductsagreement', 'oxserviceproductsagreement');
});
