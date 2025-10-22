'use strict';

import { PRODUCTS_DATA } from './productData.js';

import {
  gridContainer,
  gridBox,
  confirmOrderBtn,
  startNewOrderBtn,
  appContainer,
  cartState,
  cartDiv,
  cancelSvg,
  modalOverlay,
} from './state-and-dom.js';

import {
  renderCartSummary,
  updateProductControlAndCart,
  openConfirmationModal,
  resetAppState,
} from './cart-logic.js';

import { getCartItemCount, saveStateToLocaleStorage } from './helpers.js';

// EVENT HANDLERS (Respond to Clicks)
// Delegated to the grid parent.
const handleProductClick = function (event) {
  // This tries to find the container with the .grid-box class name.
  const gridBox = event.target.closest('.grid-box');
  // /////////////////////////////////////////////

  // If there is no grid box, no further action should be performed.
  if (!gridBox) return;
  // //////////////////////////////
  const productId = gridBox.dataset.id;

  // If the item exists in cartState, use its currentQuantity; otherwise, assume the quantity is zero.
  let currentQuantity = cartState[productId]
    ? cartState[productId].quantity
    : 0;

  let newQuantity = currentQuantity;

  // Handle button clicks to determine newQuantity
  // When the Add To Cart button is clicked, the quantity which is assumed to be zero(0) is now one(1).
  // If an event click happens on the increment svg(+), the quantity should be increased by one(1).
  // If an event click happens on the decrement svg(-), the quantity should be decreased by one(1).
  if (event.target.classList.contains('cart-btn')) {
    newQuantity = 1;
  } else {
    const controlTarget = event.target.closest(
      '.increment-svg, .decrement-svg'
    );
    if (controlTarget) {
      if (controlTarget.classList.contains('increment-svg')) {
        newQuantity++;
      } else if (
        controlTarget.classList.contains('decrement-svg') &&
        currentQuantity > 0
      ) {
        newQuantity--;
      } else {
        return;
      }
    }
  }

  // Since the function or duty of the updateProductControlAndCart is to update the cartState with the object of the product that was clicked, we are now passing the gridBox as an argument, and also the quantity, so that when any of the looped gridBox is clicked on, it should add the object of that particular gridBox to the cartState using the
  updateProductControlAndCart(gridBox, newQuantity);
};

const handleCartClick = function (event) {
  // Storing the remove button that was clicked in a variable.
  const removeButton = event.target.closest('.remove-item-btn');
  // If there is a remove-svg, the dataset/id of that remove button that was clicked will be stored in the productIdToRemove variable, and it is the object in the productIdToRemove variable that was gotten with the dataset that will be deleted.
  if (removeButton) {
    const productIdToRemove = removeButton.dataset.id;

    // Remove the items from the cart state
    delete cartState[productIdToRemove];

    // Find the corresponding product card on the menu to reset its controls
    // When a remove button is clicked and the id/dataset is stored in the productIdToRemove, the productCardToReset takes that id/dataset, and finds its container.
    const productCardToReset = document.querySelector(
      `.grid-box[data-id="${productIdToRemove}"]`
    );

    // If there is a container which has been extracted, since this is inside a function that is for removing and deleting, productCardToReset is passed as an argument to the updateProductAndcart function, telling it which container should be set to 0. 0 is passed as a second argument, so it resets the quantity to 0.
    if (productCardToReset) {
      // Reset the menu control for the item back to 'Add to Cart
      updateProductControlAndCart(productCardToReset, 0);
      saveStateToLocaleStorage();
    } else {
      // If the item wasn't on the current screen, just re-render the cart.
      // If no matching product was found, like if the product you want to remove is not part of the gridBoxes that's being displayed on the UI, delete it from the cartState and re-render the UI (renderCartSummary).
      delete cartState[productIdToRemove];
      renderCartSummary();
    }
  }
};

// This function is the one that renders the JSON file as girdBoxes to the DOM.
const renderProductGrid = function () {
  gridBox.forEach((grid, index) => {
    // Get the corresponding object from the json array using the index
    const item = PRODUCTS_DATA[index];
    // ////////////////////////////////

    //   Formating the currency to ensure it has two decimals, and the dollar sign.
    const formattedPrice = item.price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    });

    //   //////////////////////////

    //   Check if the item exists for the current index to avoid errors
    if (item) {
      const parentDiv = document.createElement('div');
      const boxCategory = document.createElement('div');
      const boxName = document.createElement('div');
      const boxPrice = document.createElement('div');

      boxCategory.innerHTML = `<p class="p-category">${item.category}</p>`;
      boxName.innerHTML = `<p class="p-name">${item.name}</p>`;
      boxPrice.innerHTML = `<p class="p-price">${formattedPrice}</p>`;

      parentDiv.classList.add('parent-div');
      parentDiv.appendChild(boxCategory);
      parentDiv.appendChild(boxName);
      parentDiv.appendChild(boxPrice);

      grid.appendChild(parentDiv);
    }
  });
};

const initialiseApp = function () {
  // Calls the locale storage function once the page loads.
  saveStateToLocaleStorage();
  // ////////////////////

  // Renders the Grid UI.
  renderProductGrid();
  // //////////////////////////////////////

  // This checks if both the Add To Cart and Value buttons are visible or true on load. If true, the Value button button should be hidden.
  document.querySelectorAll('.box').forEach((card) => {
    const addToCart = card.querySelector('.cart-btn');
    const valueBtn = card.querySelector('.btn-value');

    if (addToCart && valueBtn) {
      addToCart.classList.remove('hidden');
      valueBtn.classList.add('hidden');
    }
  });
  // //////////////////////////////////////////////////////

  // The productId is the dataset of the product's HTML. Item is the product's entire object properties.
  for (const [productId, item] of Object.entries(cartState)) {
    // If there is no item(object property), or the quantity of that particularobject is less than zero, the command should jump to the next productId. It is a safety check to ensure that the UI is only updated with valid items that have a positive quantity.
    if (!item || item.quantity <= 0) continue;
    const productCard = document.querySelector(
      `.grid-box[data-id='${productId}']`
    );
    if (productCard) {
      // If there is a product with a matchID(dataset), it sgould be passed in as an argument in the updateProductControlAndCart function, meaning the exact product courtesy of its dataset should be loaded, and also with its quantity.
      updateProductControlAndCart(productCard, item.quantity);
    }
  }

  gridContainer.addEventListener('click', handleProductClick);

  document
    .querySelector('.display-cart')
    .addEventListener('click', handleCartClick);

  renderCartSummary();

  // This helps to remove the FLASH OF UNSTYLED CONTENT (FOUC).
  if (appContainer) {
    appContainer.classList.add('initialised');
  }
  // ////////////////////////////////////////////////
};

initialiseApp();

// Adding Event listeners to the Confirm Order and Start New Order buttons.
const confirmOrder = function () {
  confirmOrderBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openConfirmationModal();
    modalOverlay.classList.remove('hidden');
  });
};
confirmOrder();
// /////////////////////////////////////////////

// When the Start Order Button is clicked
const startNewOrder = function () {
  startNewOrderBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetAppState();
  });
};
startNewOrder();
// ///////////////////////////////////////////

// Adding a click event listener to the parent container of the cart-svg, so that when a click event happens and the cart is not empty, the modal overlay(confirmation/succes page) should be displayed.
const cartOrder = function () {
  cartDiv.addEventListener('click', (e) => {
    e.preventDefault();
    if (e.target.classList.contains('cart-span') && getCartItemCount()) {
      openConfirmationModal();
      modalOverlay.classList.remove('hidden');
    }
  });
};
cartOrder();
// ////////////////////////////////////////////////////////////////

// Function to remove/cancel an order.
const removeOrder = function () {
  cancelSvg.addEventListener('click', (e) => {
    e.preventDefault();
    modalOverlay.classList.add('hidden');
  });
};
removeOrder();
// /////////////////////////////////////////////////////
