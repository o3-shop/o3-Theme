document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const forms = document.querySelectorAll('.needs-validation');

    Array.from(forms).forEach(form => {
        const password = form.querySelector('#userPassword');
        const confirmPassword = form.querySelector('#userPasswordConfirm');

        // ==========================================
        // PASSWORD-SPECIFIC VALIDATION
        // ==========================================

        const passwordLengthInput = document.querySelector('[data-js="password-length"]');
        const minLength = passwordLengthInput ? parseInt(passwordLengthInput.value, 10) : 10;

        // Elements for password validation
        const passwordBar = form.querySelector('.component__password-bar');
        const passwordLabel = form.querySelector('.component__password-label');
        const requirements = form.querySelectorAll('.component__password-requirement');

        // Password Toggle Buttons
        const toggleButtons = form.querySelectorAll('[data-js="toggle-password"]');

        // Password toggle functionality
        toggleButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                const targetInput = form.querySelector(`#${targetId}`);

                if (targetInput) {
                    const isPassword = targetInput.type === 'password';
                    targetInput.type = isPassword ? 'text' : 'password';
                    button.setAttribute('aria-pressed', isPassword ? 'true' : 'false');

                    // Toggle SVGs
                    const svgs = button.querySelectorAll('svg');
                    if (svgs.length === 2) {
                        svgs[0].style.display = isPassword ? 'none' : 'block';
                        svgs[1].style.display = isPassword ? 'block' : 'none';
                    }
                }
            });
        });

        // Check password criteria
        const checkPasswordRequirements = (value) => {
            const checks = {
                length: value.length >= minLength,
                uppercase: /[A-Z]/.test(value),
                lowercase: /[a-z]/.test(value),
                number: /[0-9]/.test(value),
                special: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?/\\~]/.test(value)
            };

            let metCount = 0;

            // Update requirements
            requirements.forEach(req => {
                const reqType = req.getAttribute('data-req');
                if (checks[reqType]) {
                    req.classList.add('is-met');
                    metCount++;
                } else {
                    req.classList.remove('is-met');
                }
            });

            return { checks, metCount };
        };

        // Update password strength
        const updatePasswordStrength = (metCount) => {

            passwordBar.classList.remove('is-weak', 'is-medium', 'is-strong');
            passwordLabel.classList.remove('is-weak', 'is-medium', 'is-strong');

            let strengthClass = '';
            let labelText = '';

            if (metCount === 0) {
                labelText = '';
            } else if (metCount < 4) {
                // Less than 4 out of 5 criteria = Weak
                strengthClass = 'is-weak';
                labelText = passwordLabel.getAttribute('data-label-weak') || 'Schwach';
            } else if (metCount === 4) {
                // Exactly 4 out of 5 criteria = Average
                strengthClass = 'is-medium';
                labelText = passwordLabel.getAttribute('data-label-medium') || 'Mittel';
            } else {
                // All 5 criteria met = Strong
                strengthClass = 'is-strong';
                labelText = passwordLabel.getAttribute('data-label-strong') || 'Stark';
            }

            if (strengthClass) {
                passwordBar.classList.add(strengthClass);
                passwordLabel.classList.add(strengthClass);
            }

            passwordLabel.textContent = labelText;
            passwordBar.setAttribute('aria-valuenow', metCount);
        };

        // Custom Validity for Password Requirements
        const validatePasswordRequirements = (value) => {
            if (!value) {
                // Empty field - HTML5 required attribute takes over
                password.setCustomValidity('');
                return;
            }

            const { checks } = checkPasswordRequirements(value);
            const allMet = Object.values(checks).every(check => check === true);

            if (!allMet) {
                password.setCustomValidity(' ');
            } else {
                password.setCustomValidity('');
            }
        };

        // Event listener for password entry (only if elements are present)
        if (password && passwordBar && passwordLabel && requirements.length > 0) {
            password.addEventListener('input', () => {
                const { metCount } = checkPasswordRequirements(password.value);
                updatePasswordStrength(metCount);
                validatePasswordRequirements(password.value);

                // Also check the confirmation field if it has already been filled in.
                if (confirmPassword && confirmPassword.value) {
                    if (password.value !== confirmPassword.value) {
                        confirmPassword.setCustomValidity(' ');
                    } else {
                        confirmPassword.setCustomValidity('');
                    }
                }
            });
        }

        // ==========================================
        // BOOTSTRAP VALIDATION
        // ==========================================

        // Real-time verification when entering data in the confirmation field
        if (password && confirmPassword) {
            confirmPassword.addEventListener('input', () => {
                if (password.value !== confirmPassword.value) {
                    confirmPassword.setCustomValidity(' ');
                } else {
                    confirmPassword.setCustomValidity('');
                }
            });
        }

        // ==========================================
        // ZIP AND CITY TYPED INTO EACH OTHER'S FIELD
        // ==========================================

        // A city needs a letter (its `pattern`). A ZIP is not judged on its
        // own, as postcodes of some countries have fewer than two digits or
        // none. It is refused only next to a city that fails, and only if it
        // has fewer than two digits itself: then the two values were most
        // likely typed into each other's field, and both hints say where each
        // value belongs. A required ZIP of spaces only counts as empty, as it
        // does for the server.
        const twoDigits = /\p{Nd}.*\p{Nd}/u;
        const addressPairs = Array.from(form.querySelectorAll('input[name$="__oxzip]"]'), zip => {
            const citySelector = `input[name="${CSS.escape(zip.name.replace(/__oxzip\]$/, '__oxcity]'))}"]`;
            // The nearest block around the ZIP that holds a city is its address.
            let scope = zip.parentElement;
            while (scope !== form && !scope.querySelector(citySelector)) {
                scope = scope.parentElement;
            }
            return { zip, city: scope.querySelector(citySelector) };
        }).filter(pair => pair.city);

        // Correcting only the city after a refused submit would save the town
        // name as ZIP. So a refused ZIP stays refused while it still holds that
        // value and reads like a town: five letters in a row, which no postcode
        // has, or the same text as the city. A real postcode ("HM BX") passes
        // as soon as the city is corrected.
        const isTownName = (zip, city) => {
            const [a, b] = [zip, city].map(value => value.trim().toLowerCase());
            return /\p{L}{5}/u.test(a) || a.includes(b) || b.includes(a);
        };

        const checkZip = pair => {
            const zip = pair.zip.value;
            const swapped = pair.city.validity.patternMismatch && !twoDigits.test(zip);
            const stillTown = zip.trim() === pair.refusedZip && isTownName(zip, pair.city.value);
            const blank = pair.zip.required && zip.trim() === '';
            pair.zip.setCustomValidity(swapped || stillTown || blank ? ' ' : '');
            return swapped;
        };
        addressPairs.forEach(pair => {
            // `change` too: address lookup scripts may set values without `input`.
            ['input', 'change'].forEach(type => {
                pair.zip.addEventListener(type, () => checkZip(pair));
                pair.city.addEventListener(type, () => checkZip(pair));
            });
        });

        // ==========================================
        // FOCUS THE FIRST FAILING FIELD
        // ==========================================

        // A failing field may sit in a closed editor (billing address, saved
        // delivery address). Open that editor with its own toggle button, the
        // same click the customer would make, then focus the field. Bootstrap
        // ignores toggles while a panel slides, so each step waits for the
        // panels to settle. A panel without a toggle button (module markup) is
        // opened directly.
        let pendingFocus = false;
        const focusFirstInvalid = () => {
            if (!pendingFocus) {
                return;
            }
            const field = form.querySelector('input:invalid, select:invalid, textarea:invalid');
            const editor = field?.closest('.collapse:not(.show), .collapsing');
            if (!editor || !form.contains(editor)) {
                pendingFocus = false;
                field?.focus();
                return;
            }
            if (editor.classList.contains('collapsing')) {
                return;
            }
            for (const button of document.querySelectorAll('[data-bs-toggle="collapse"][data-bs-target]')) {
                let panels;
                try {
                    panels = Array.from(document.querySelectorAll(button.dataset.bsTarget));
                } catch {
                    // Not a CSS selector (Bootstrap escapes some itself); not our editor's toggle.
                    continue;
                }
                if (panels.includes(editor)) {
                    if (!panels.some(panel => panel.classList.contains('collapsing'))) {
                        button.click();
                    }
                    return;
                }
            }
            editor.classList.add('show');
            focusFirstInvalid();
        };
        form.addEventListener('shown.bs.collapse', focusFirstInvalid);
        form.addEventListener('hidden.bs.collapse', focusFirstInvalid);

        // Verification upon form submission
        form.addEventListener('submit', event => {

            // Check password requirements (only if password field exists)
            if (password) {
                validatePasswordRequirements(password.value);
            }

            // Check password match (only if both fields exist)
            if (password && confirmPassword) {
                if (password.value !== confirmPassword.value) {
                    confirmPassword.setCustomValidity(' '); // Marked as invalid
                } else {
                    confirmPassword.setCustomValidity(''); // Set as valid if passwords match
                }
            }

            addressPairs.forEach(pair => {
                // Nothing to remember of an empty ZIP.
                if (checkZip(pair) && pair.zip.value.trim() !== '') {
                    pair.refusedZip = pair.zip.value.trim();
                }
            });

            // Check form validation status; show the hints before anything else can fail
            const valid = form.checkValidity();
            form.classList.add('was-validated');
            if (!valid) {
                event.preventDefault();
                event.stopPropagation();
                pendingFocus = true;
                focusFirstInvalid();
            }
        }, false);
    });
});