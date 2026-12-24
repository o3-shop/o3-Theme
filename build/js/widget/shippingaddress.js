document.addEventListener('DOMContentLoaded', function() {

    // returns the correct reloadaddress value
    function getReloadValue(selectValue) {
        return selectValue === '-1' ? '1' : '2';
    }

    // removes edit and delete buttons inside .user__shippingaddress-change
    function removeButtons() {
        const shippingForm = document.querySelector('.user__shippingaddress-change');
        if (shippingForm) {
            shippingForm.querySelectorAll('.btn-edit, .btn-delete').forEach(button => button.remove());
        }
    }

    const fieldsOf = addressForm => Array.from(addressForm.querySelectorAll('input, select'));

    // The form of the "new delivery address" radio; next to it stands the
    // editor of the selected saved address, with fields of the same names.
    const newAddress = document.querySelector('#address_new');
    const newAddressForm = document.querySelector('label[for="address_new"] .user__shippingaddress-form');

    // "New delivery address" picked: the saved address can no longer be edited,
    // and the country and state the new form was rendered with are cleared.
    function setNewAddress() {
        syncShippingFields();

        // remove .btn-edit and .btn-delete buttons inside .user__shippingaddress-change
        removeButtons();

        if (newAddressForm) {
            const countrySelect = newAddressForm.querySelector("select[name='deladr[oxaddress__oxcountryid]']");
            const stateSelect = newAddressForm.querySelector("select[name='deladr[oxaddress__oxstateid]']");
            if (countrySelect) countrySelect.value = "";
            if (stateSelect) stateSelect.value = "";
        }
    }

    // set form values and submit
    function submitForm() {
        const orderForm = document.querySelector("form[name='order']");
        const changeClassValue = document.querySelector("input[name='changeClass']").value;

        orderForm.querySelector("input[name='cl']").value = changeClassValue;
        orderForm.querySelector("input[name='fnc']").value = '';
        orderForm.submit();
    }

    // The checkbox "use billing address as shipping address" alone opens and
    // closes the delivery section and disables the delivery fields, so they are
    // neither validated nor sent while the box is ticked; the server ignores
    // them then as well. Of the saved address and the new one, only the
    // selected address is enabled, so only that one is sent.
    const useBillingAddress = document.querySelector('#user__shippingaddress-chance');
    const shippingSection = document.querySelector('#user__shippingaddress-change');
    const shippingFieldset = document.querySelector('#user__shippingaddress-fields');
    const shippingForms = Array.from(document.querySelectorAll('.user__shippingaddress-form'));

    // Fields disabled here, to leave alone those a module disabled itself.
    const switchedOff = new Set();

    function syncShippingSection() {
        const useBilling = useBillingAddress.checked;
        shippingSection.classList.toggle('show', !useBilling);
        useBillingAddress.setAttribute('aria-expanded', String(!useBilling));
    }

    function syncShippingFields() {
        const useBilling = Boolean(useBillingAddress?.checked);
        if (shippingFieldset) {
            shippingFieldset.disabled = useBilling;
        }
        shippingForms.forEach(addressForm => {
            // Child themes with an older copy of form/fieldset/user_shipping
            // have no fieldset; there each field follows the box itself.
            const unused = (useBilling && !shippingFieldset)
                || (Boolean(newAddressForm) && (addressForm === newAddressForm) !== newAddress.checked);
            fieldsOf(addressForm).forEach(field => {
                if (unused && !field.disabled) {
                    field.disabled = true;
                    switchedOff.add(field);
                } else if (!unused && switchedOff.delete(field)) {
                    field.disabled = false;
                }
            });
        });
    }

    // Coming back to the page, the browser restores what the customer typed
    // between `load` and `pageshow`, but skips disabled fields. So no delivery
    // field is disabled until `pageshow`, which then follows the box and the
    // address as restored. The "new address" form is rendered disabled, as is
    // in older child themes the form shown without saved addresses.
    const renderedDisabled = newAddressForm ? [newAddressForm] : shippingFieldset ? [] : shippingForms;
    renderedDisabled.flatMap(fieldsOf).forEach(field => { field.disabled = false; });

    window.addEventListener('pageshow', () => {
        syncShippingFields();
        if (newAddress?.checked) {
            removeButtons();
        }
    });
    // A submit before `pageshow`. Capture phase: runs before the form check of validate.js.
    shippingForms[0]?.closest('form')?.addEventListener('submit', syncShippingFields, true);

    if (useBillingAddress && shippingSection) {
        // Child themes may still carry the former Bootstrap collapse toggle on
        // the checkbox; it would fight with the sync below.
        useBillingAddress.removeAttribute('data-bs-toggle');
        syncShippingSection();
        useBillingAddress.addEventListener('change', () => {
            syncShippingSection();
            syncShippingFields();
        });
        window.addEventListener('pageshow', syncShippingSection);
    }

    // event listener for shipping address changes
    const addressSelect = document.querySelectorAll("input[name='oxaddressid']");

    if(addressSelect.length !== 0) {
        addressSelect.forEach(select => {
            select.addEventListener('change', function() {
                const selectValue = this.value;
                const reloadAddressInput = document.querySelector("input[name='reloadaddress']");

                if (reloadAddressInput) {
                    reloadAddressInput.value = getReloadValue(selectValue);
                }

                if (selectValue !== '-1') {
                    // disable form validation and hide form
                    /*
                    document.querySelectorAll('.js-oxValidate').forEach(element => {
                        element.removeEventListener('submit', function() {});
                    });
                    */

                    submitForm();
                } else {
                    setNewAddress();
                }
            });
        });
    }

});
