import { PRODUCTS_DATA } from './productData.js';
import {
  cartState,
  cartDetailsList,
  totalItemsCountSpan,
  cartSummaryFooter,
  modalOverlay,
  orderTotalAmount,
  modalCartSummary,
  emptyCartState,
  cartSpan,
} from './state-and-dom.js';

import {
  calculateOrderTotal,
  getCartItemCount,
  saveStateToLocaleStorage,
} from './helpers.js';

// This is a generic function uses the find array method to find the product that would be passed in as an argument by any function calling it.
const getProductDetails = function (productId) {
  // Searches the array where the item.name exactly matches the HTML data-id

  return (
    PRODUCTS_DATA.find((item) => item.name === productId) || {
      name: productId,
      price: 0.0,
      image: { thumbnail: '' },
    }
  );
};
// ////////////////////////////////////

export const updateProductControlAndCart = function (card, newQuantity) {
  // The first parameter which is the card, is the container of the product(gridBox).

  // When a product is clicked, this variable stores/extracts the id that is stored in the dataset in HTML.
  const productId = card.dataset.id;
  // /////////////////////////////////////////

  // Since the getProductDetails is a function that uses the find array method to find the product that was clicked on, this itemDetails variable stores the object of the product that was clicked, because productId was passed in as an argument in the getProductDetails function.
  const itemDetails = getProductDetails(productId);
  // /////////////////////////////////

  // Find controls specific to this one product

  const valueSpan = card.querySelector('.value-span');
  const addToCart = card.querySelector('.cart-btn');
  const valueBtn = card.querySelector('.btn-value');
  const imageBgDiv = card.querySelector('.img-bg');
  if (!valueSpan || !addToCart || !valueBtn) {
    console.error(
      `Error: Missing element in product-card ID: ${productId}. Check classed: .btn-value, .value-span, .btn-cart`
    );
    return;
  }

  //   Update cart state(Data)
  // IF the quantity of the card clicked is greater than 0, the cartState should be updated with the object of that product using the id in the dataset to find the exact product. This is possible because of the variables above. By default, the json array does not have the quantity property, but we've added it, because we are creating a new object wit it as a property using newQuantity (second parameter/argument).
  if (newQuantity > 0) {
    cartState[productId] = {
      name: itemDetails.name,
      price: itemDetails.price,
      quantity: newQuantity,
      image: itemDetails.image,
    };
    // //////////////////////////////////////////
  } else {
    // If the quantity of the product is less than 0, it should delete the object of that particular product from the cartState.
    // To remove item if quantity hits 0
    delete cartState[productId];
  }
  // ///////////////////////////////////////

  // Update local product control UI (Toggle + Quantity Display)

  valueSpan.textContent = newQuantity;

  if (newQuantity === 0) {
    addToCart.classList.remove('hidden');
    valueBtn.classList.add('hidden');
    imageBgDiv.classList.remove('active-product');
  } else {
    addToCart.classList.add('hidden');
    valueBtn.classList.remove('hidden');
    imageBgDiv.classList.add('active-product');
  }

  // Update Global Cart Summary UI
  renderCartSummary();

  saveStateToLocaleStorage();
};

export const renderCartSummary = function () {
  // Whenever the renderCartSummary is called, it should empty the cartDetailsList.
  cartDetailsList.innerHTML = '';
  // /////////////////////////////////////////////

  //   Updating the "Your Cart" span, and the cart svh span with the number of selections made by the user.
  const totalCount = getCartItemCount();
  totalItemsCountSpan.textContent = totalCount;
  cartSpan.textContent = totalCount;
  // ///////////////////////////////////////////////

  // Toggle visibility based on total count.

  if (totalCount > 0) {
    emptyCartState.style.display = 'none';
    cartDetailsList.classList.add('active');
    cartSummaryFooter.classList.remove('hidden');
  } else {
    emptyCartState.style.display = 'block';
    cartDetailsList.classList.remove('active');
    cartSummaryFooter.classList.add('hidden');
  }

  let cartHTML = '';

  // The dataset/id of the product that was clicked or added to the cart.
  for (const productId in cartState) {
    // /////////////////////////////////////////////////////////

    // This stores the entire properties of the product that was clicked, and that is what we use to build the "Your Cart" section.
    const item = cartState[productId];
    // ///////////////////////////////////////

    if (item.quantity > 0) {
      const lineTotal = item.price * item.quantity;

      // Build the detailed line item HTML with the remove button (x)

      cartHTML += `
            <div class="cart-item-row" data-id="${productId}">
             <img class="img-thumbnail"src="${item.image.thumbnail}">
            <div class="item-info"><p class="item-name">${item.name}</p>
            <div class="items-details-row">
            <span class="quantity-display">${item.quantity}x</span> 
            <div class="line-total-div">
            <p class="item-details"> @$${item.price.toFixed(2)}</p>

            <span class="line-total">$${lineTotal.toFixed(2)}</span>
            </div>
            </div>
            </div>
            <button class="remove-item-btn" data-id="${productId}">X</button>
            </div>
            `;
    }
    cartDetailsList.innerHTML = cartHTML;

    const finalTotal = calculateOrderTotal();

    orderTotalAmount.textContent = finalTotal.toFixed(2);
  }
};

export const openConfirmationModal = function () {
  // Copy the current cart summary into the modal

  const cartDetailsList = document.getElementById('cart-details-list');

  const orderTotalRow = document.querySelector('.order-total-row');

  // Creating a temporary container to make it possible
  // to select all the remove buttons.
  const tempContainer = document.createElement('div');

  // The temporary container now has access to the cart details list.
  tempContainer.innerHTML = cartDetailsList.innerHTML;
  // /////////////////////////////////////
  // ////////////////////////////////////////

  // Selecting all the remove buttons and removing them.
  const removeButtons = tempContainer.querySelectorAll('.remove-item-btn');

  removeButtons.forEach((rmvBtns) => {
    rmvBtns.remove();
  });
  // ///////////////////////////////////

  // ForEach Loop to add display:flex; to the div, line-total-div.
  const lineTotalDiv = tempContainer.querySelectorAll('.line-total-div');
  lineTotalDiv.forEach((lineDiv) => {
    lineDiv.classList.add('line-active');
  });
  // ///////////////////////////////////////////

  //   Clone the list and footer content.
  modalCartSummary.innerHTML = ` 
      ${tempContainer.innerHTML} <div class="modal-footer">${orderTotalRow.innerHTML}</div>`;

  modalOverlay.classList.add('hide');
};

// Close modal and rest app state
export const resetAppState = function () {
  // Hide the modal
  modalOverlay.classList.remove('hide');

  // Clear the cart state(This resets the data model)
  Object.keys(cartState).forEach((key) => {
    delete cartState[key];
  });
  // Reset the main cart UI (It will show "Your Cart (0)")
  renderCartSummary();

  // Reset all products on the grid menu
  const allGridBoxes = document.querySelectorAll('.box');

  allGridBoxes.forEach((gridCard) => {
    // Calling update with 0 for each product
    updateProductControlAndCart(gridCard, 0);
  });
};
