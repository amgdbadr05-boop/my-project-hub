document.addEventListener("DOMContentLoaded", () => {

    const navbar =
        document.querySelector(
            ".navbar"
        );
        
    const menuBtn =
        document.getElementById("menuToggle");

    let lastScroll = 0;

    window.addEventListener(
        "scroll",
        () => {

            const current =
                window.pageYOffset;

            if (
                current > 100
            ) {

                navbar.style.background =
                    "rgba(255,255,255,.18)";

                navbar.style.backdropFilter =
                    "blur(20px)";

                navbar.style.boxShadow =
                    "0 20px 40px rgba(0,0,0,.15)";
            }
            else {

                navbar.style.background =
                    "";

                navbar.style.boxShadow =
                    "";
            }

            if (
                current > lastScroll &&
                current > 200
            ) {

                navbar.style.transform =
                    "translateY(-120%)";
            }
            else {

                navbar.style.transform =
                    "translateY(0)";
            }

            lastScroll =
                current;
        }
    );

    const links =
        document.querySelectorAll(
            "nav a"
        );

    links.forEach(
        (link) => {

            link.addEventListener(
                "mouseenter",
                () => {

                    link.animate(
                        [
                            {
                                transform:
                                    "translateY(0)"
                            },
                            {
                                transform:
                                    "translateY(-3px)"
                            },
                            {
                                transform:
                                    "translateY(0)"
                            }
                        ],
                        {
                            duration:300
                        }
                    );
                }
            );
        }
    );

});


const menuToggle =
    document.getElementById("menuToggle");

const mobileMenu =
    document.querySelector("nav ul");

if(menuToggle && mobileMenu){

    menuToggle.addEventListener(
        "click",
        () => {
            mobileMenu.classList.toggle("active");
        }
    );
}

