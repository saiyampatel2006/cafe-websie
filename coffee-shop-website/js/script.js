document.addEventListener("DOMContentLoaded", () => {
  // CONTACT FORM JS
  const myForm = document.getElementById("form");

  myForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const nameError = document.querySelector(".name-error");
    const emailError = document.querySelector(".email-error");
    const messageError = document.querySelector(".message-error");

    // Clear previous error messages
    nameError.textContent = "";
    emailError.textContent = "";
    messageError.textContent = "";

    const formData = new FormData(this);
    const username = formData.get("name").trim();
    const email = formData.get("email").trim();
    const message = formData.get("message").trim();

    let hasError = false;

    if (username === "") {
      nameError.textContent = "Name is required.";
      hasError = true;
    } else if (username.length < 3 || username.length > 20) {
      nameError.textContent = "Username must be between 3 and 20 characters.";
      hasError = true;
    }

    if (email === "") {
      emailError.textContent = "Email is required.";
      hasError = true;
    } else if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
    ) {
      emailError.textContent = "Please enter a valid email address.";
      hasError = true;
    }

    if (message === "") {
      messageError.textContent = "Message is required.";
      hasError = true;
    } else if (message.length < 5) {
      messageError.textContent = "Message must be at least 5 characters.";
      hasError = true;
    }

    if (hasError) return;

    alert(
      `Thank you! Your data has been submitted.\n\nName: ${username}\nEmail: ${email}\nMessage: ${message}`
    );
  });

  // HEADER JS
  const navLinks = document.getElementById("nav-links");
  const openMenu = document.getElementById("openMenu");
  const closeMenu = document.getElementById("closeMenu");
  const header = document.getElementById("header");

  // open the navigation menu
  function openNav() {
    navLinks.classList.add("expanded"); // Expand nav menu
    navLinks.classList.remove("collapsed"); // Remove collapsed state
    openMenu.classList.add("hidden"); // Hide open menu icon
    closeMenu.classList.remove("hidden"); // Show close menu icon
    document.body.style.overflowY = "hidden"; // Disable scrolling
  }

  // close the navigation menu
  function closeNav() {
    navLinks.classList.remove("expanded"); // Remove expanded state
    navLinks.classList.add("collapsed"); // Collapse nav menu
    openMenu.classList.remove("hidden"); // Show open menu icon
    closeMenu.classList.add("hidden"); // Hide close menu icon
    document.body.style.overflowY = "scroll"; // Re-enable scrolling
  }

  // Add click event listeners for opening and closing the menu
  openMenu.addEventListener("click", openNav);
  closeMenu.addEventListener("click", closeNav);

  const links = navLinks.querySelectorAll("a");
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        closeNav();
      }
    });
  });

  if (window.innerWidth > 768) {
    navLinks.classList.remove("collapsed", "expanded");
    navLinks.style.display = "flex";
    openMenu.classList.add("hidden");
    closeMenu.classList.add("hidden");
  } else {
    // Detect clicks outside the header
    document.addEventListener("click", function (event) {
      if (header && !header.contains(event.target)) {
        closeNav();
      }
    });
    // For smaller screenss
    navLinks.classList.add("collapsed");
    navLinks.classList.remove("expanded");
    openMenu.classList.remove("hidden");
    closeMenu.classList.add("hidden");
  }

  //   Slider JS
  const sliderTrack = document.getElementById("slider-track");
  const slideLeft = document.getElementById("slide-left");
  const slideRight = document.getElementById("slide-right");

  let currentIndex = 0;
  let itemsToShow = 3;
  const totalItems = sliderTrack.children.length;

  // slider responsiveness from js side
  let screenSize = window.innerWidth;

  if (screenSize <= 768) {
    itemsToShow = 2;
  }
  if (screenSize <= 500) {
    itemsToShow = 1;
  }

  slideRight.addEventListener("click", () => {
    if (currentIndex < totalItems - itemsToShow) {
      // updating Index
      currentIndex++;
      updateSlider();
    }
  });

  slideLeft.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateSlider();
    }
  });

  // check the left and right button access to perform the action ( disable or not )
  function checkCurrentIndex() {
    slideLeft.classList.toggle("disable", currentIndex === 0);
    slideRight.classList.toggle(
      "disable",
      currentIndex === totalItems - itemsToShow
    );
  }
  checkCurrentIndex();

  function updateSlider() {
    checkCurrentIndex();
    const slideWidth = sliderTrack.children[0].offsetWidth; //extract the slider width
    sliderTrack.style.transform = `translateX(-${slideWidth * currentIndex}px)`;
  }

  //   Gallery JS
  const buttons = document.querySelectorAll(".filter-btn-group button");
  const items = document.querySelectorAll(
    ".gallery-posts-wrapper .gallery-image-wrapper"
  );

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const selectedCategory = button.dataset.category;

      items.forEach((card) => {
        const cardCategory = card.dataset.category;

        if (selectedCategory === "all" || cardCategory === selectedCategory) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  //   FAQ JS
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");

    btn.addEventListener("click", () => {
      //TODO Auto Hide the open answer when click on other or itself
      //   faqItems.forEach((i) => {
      //     if (i !== item) {
      //       i.classList.remove("active");
      //       i.querySelector(".icon").textContent = "+";
      //     }
      //   });

      item.classList.toggle("active");
    });
  });

  // CART JS
  let cart = JSON.parse(localStorage.getItem('cart')) || [];

  const cartBtn = document.getElementById('cartBtn');
  const cartModal = document.getElementById('cartModal');
  const closeCart = document.getElementById('closeCart');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // Update cart count
  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }

  // Update cart UI
  function updateCartUI() {
    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      const cartItem = document.createElement('div');
      cartItem.className = 'cart-item';
      cartItem.innerHTML = `
        <div class="cart-item-info">
          <img src="${item.image}" alt="${item.name}">
          <div class="cart-item-details">
            <h4>${item.name}</h4>
            <p>Rs. ${item.price}</p>
          </div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn" onclick="changeQuantity(${index}, -1)">-</button>
          <span>${item.quantity}</span>
          <button class="quantity-btn" onclick="changeQuantity(${index}, 1)">+</button>
          <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
        </div>
      `;
      cartItems.appendChild(cartItem);
    });

    cartTotal.textContent = total;
    updateCartCount();
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  // Add item to cart
  function addToCart(name, price, image) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name, price: parseInt(price.replace('Rs. ', '')), image, quantity: 1 });
    }
    updateCartUI();
    Toastify({
      text: `${name} added to cart!`,
      duration: 1500,
      gravity: "top",
      position: "right",
      backgroundColor: "linear-gradient(to right, #00b09b, #96c93d)",
    }).showToast();
  }

  // Change quantity
  window.changeQuantity = function(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    updateCartUI();
  }

  // Remove item
  window.removeItem = function(index) {
    cart.splice(index, 1);
    updateCartUI();
  }

  // Open cart modal
  cartBtn.addEventListener('click', () => {
    cartModal.style.display = 'block';
    updateCartUI();
  });

  // Close cart modal
  closeCart.addEventListener('click', () => {
    cartModal.style.display = 'none';
  });

  // Close modal when clicking outside
  window.addEventListener('click', (event) => {
    if (event.target === cartModal) {
      cartModal.style.display = 'none';
    }
  });

  // Checkout
  checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) {
      Toastify({
        text: "Your cart is empty!",
        duration: 3000,
        gravity: "top",
        position: "center",
        backgroundColor: "linear-gradient(to right, #ff5f6d, #ffc371)",
      }).showToast();
      return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    try {
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          total: total,
          customerInfo: {} // Could add customer details later
        })
      });

      if (response.ok) {
        const result = await response.json();
        Toastify({
          text: `Order placed successfully! Order ID: ${result.orderId}`,
          duration: 5000,
          gravity: "top",
          position: "center",
          backgroundColor: "linear-gradient(to right, #00b09b, #96c93d)",
        }).showToast();

        // Download invoice PDF
        const pdfResponse = await fetch(`http://localhost:3000/api/orders/${result.orderId}/pdf`);
        if (pdfResponse.ok) {
          const blob = await pdfResponse.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `invoice-${result.orderId}.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
        } else {
          console.error('Failed to download PDF');
        }

        // Clear cart
        cart = [];
        updateCartUI();
        cartModal.style.display = 'none';
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to place order');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      Toastify({
        text: `Failed to place order: ${error.message}`,
        duration: 5000,
        gravity: "top",
        position: "center",
        backgroundColor: "linear-gradient(to right, #ff5f6d, #ffc371)",
      }).showToast();
    }
  });

  // Add to cart functionality for menu items
  const orderButtons = document.querySelectorAll('.menu-product-card .btn');

  orderButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const card = button.closest('.menu-product-card');
      const name = card.querySelector('.card-title').textContent;
      const price = card.querySelector('.menu-item-price').textContent;
      const image = card.querySelector('.product-image').src;
      addToCart(name, price, image);
    });
  });

  // Initialize cart count
  updateCartCount();
});
