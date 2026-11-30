document.addEventListener("DOMContentLoaded", () => {

    const reveals = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                }
            });
        },
        {
            threshold: 0.15
        }
    );

    reveals.forEach((item) => {
        observer.observe(item);
    });

    const cards = document.querySelectorAll(".card");

    cards.forEach((card) => {

        card.addEventListener("mousemove", (e) => {

            const rect = card.getBoundingClientRect();

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const rotateY =
                ((x / rect.width) - 0.5) * 12;

            const rotateX =
                ((y / rect.height) - 0.5) * -12;

            card.style.transform =
                `
                perspective(1000px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                translateY(-10px)
                `;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform =
                "perspective(1000px) rotateX(0deg) rotateY(0deg)";
        });
    });

    const buttons = document.querySelectorAll(".btn");

    buttons.forEach((btn) => {

        btn.addEventListener("mouseenter", () => {
            btn.style.transform =
                "translateY(-5px) scale(1.05)";
        });

        btn.addEventListener("mouseleave", () => {
            btn.style.transform =
                "translateY(0) scale(1)";
        });
    });

});