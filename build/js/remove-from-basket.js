import { cancelScheduledSubmit } from './tobasket.js';

function setRemoveValue(button) {

    const inputField = button.previousElementSibling;

    if (inputField && inputField.tagName === 'INPUT' && inputField.type === 'hidden') {
        inputField.value = "1";
    }
}

// The trash button is type="button" (never the form's default button), so submit explicitly
// and send the removeBtn marker the backend needs to process the removal.
document.querySelectorAll("[data-js='remove-from-basket']").forEach(button => {
    button.addEventListener("click", function(event) {
        const form = button.form;
        if (!form) {
            return;
        }
        setRemoveValue(button);
        cancelScheduledSubmit();
        const marker = document.createElement('input');
        marker.type = 'hidden';
        marker.name = 'removeBtn';
        marker.value = '1';
        form.appendChild(marker);
        form.submit();
    });
});

// After back/forward-cache restore the page keeps the removal marker; reset it so a later
// quantity submit does not remove that row.
window.addEventListener('pageshow', function (event) {
    if (!event.persisted) {
        return;
    }
    document.querySelectorAll("input[name='removeBtn']").forEach(marker => marker.remove());
    document.querySelectorAll("[data-js='remove-from-basket']").forEach(button => {
        const inputField = button.previousElementSibling;
        if (inputField && inputField.type === 'hidden') {
            inputField.value = "0";
        }
    });
});
