document.addEventListener("DOMContentLoaded", () => {

    const container =
        document.getElementById("devicesContainer");

    if (!container || typeof devices === "undefined")
        return;

    container.innerHTML = "";

    devices.forEach((device) => {

        const card =
            document.createElement("div");

        card.className =
            "card glass reveal";

        card.innerHTML = `
            <h3>${device.name}</h3>

            <p>
                <strong>الرقم:</strong>
                ${device.serial}
            </p>

            <p>
                <strong>القسم:</strong>
                ${device.department}
            </p>

            <p>
                <strong>المستشفى:</strong>
                ${device.hospital}
            </p>

            <p>
                <strong>الحالة:</strong>
                ${device.status}
            </p>
        `;

        container.appendChild(card);
    });

    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting)
                        entry.target.classList.add(
                            "active"
                        );
                });
            },
            {
                threshold: .1
            }
        );

    document
        .querySelectorAll(".reveal")
        .forEach(el =>
            observer.observe(el)
        );
});