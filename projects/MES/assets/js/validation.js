document.addEventListener("DOMContentLoaded", () => {

    const forms = document.querySelectorAll("form");

    forms.forEach((form) => {

        form.addEventListener("submit", (e) => {

            e.preventDefault();

            const inputs =
                form.querySelectorAll(
                    "input, textarea, select"
                );

            let valid = true;

            inputs.forEach((input) => {

                input.style.borderColor = "";

                if (
                    input.value.trim() === "" ||
                    input.selectedIndex === 0
                ) {

                    valid = false;

                    input.style.borderColor =
                        "#ff5e78";

                    input.animate(
                        [
                            {transform:"translateX(0)"},
                            {transform:"translateX(-5px)"},
                            {transform:"translateX(5px)"},
                            {transform:"translateX(0)"}
                        ],
                        {
                            duration:300
                        }
                    );
                }
            });

            if (valid) {

                const btn =
                    form.querySelector("button");

                if (btn) {

                    btn.textContent =
                        "✓ تم الإرسال";

                    btn.style.background =
                        "linear-gradient(135deg,#1dd1a1,#10ac84)";

                    btn.disabled = true;
                }

                setTimeout(() => {

                    window.location.href =
                        "/request-success";

                }, 1200);
            }
        });
    });

});