document.addEventListener("DOMContentLoaded", () => {

    const container =
        document.getElementById(
            "governoratesContainer"
        );

    if (
        !container ||
        typeof governorates === "undefined"
    ) return;

    container.innerHTML = "";

    governorates.forEach((gov) => {

        const card =
            document.createElement("div");

        card.className =
            "card glass reveal";

        card.innerHTML = `
            <h3>${gov.name}</h3>

            <p>
                <strong>المستشفيات:</strong>
                ${gov.hospitals}
            </p>

            <p>
                <strong>الأجهزة:</strong>
                ${gov.devices}
            </p>

            <p>
                <strong>طلبات الصيانة:</strong>
                ${gov.requests}
            </p>
        `;

        container.appendChild(card);
    });

    const observer =
        new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {

                    if (
                        entry.isIntersecting
                    ) {
                        entry.target.classList.add(
                            "active"
                        );
                    }
                });

            },
            {
                threshold: 0.1
            }
        );

    document
        .querySelectorAll(".reveal")
        .forEach((element) => {
            observer.observe(element);
        });

});