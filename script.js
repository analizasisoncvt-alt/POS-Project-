// Dito natin itatabi ang mga order ng customer
let cart = [];

// Kukunin natin ang mga HTML elements para mamanipula natin gamit ang DOM
const orderList = document.getElementById('order-list');
const emptyMsg = document.getElementById('empty-msg');
const totalAmountSpan = document.getElementById('total-amount');
const cashTenderedInput = document.getElementById('cash-tendered');
const btnPay = document.getElementById('btn-pay');
const searchBar = document.getElementById('search-bar');

// 1. ADDT TO ORDER FUNCTION: Kapag pinindot ang mga "Add to order" na button
document.querySelectorAll('.btn-add').forEach(button => {
    button.addEventListener('click', function() {
        const name = this.getAttribute('data-name');
        const price = parseFloat(this.getAttribute('data-price'));
        const inputId = this.getAttribute('data-input');
        const quantityInput = document.getElementById(inputId);
        const quantity = parseInt(quantityInput.value);

        // Siguraduhin na valid ang quantity bago i-add
        if (quantity <= 0 || isNaN(quantity)) {
            alert("Please enter a valid quantity!");
            return;
        }

        // Tingnan natin kung may kaparehong item na ba sa cart
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            // Kung mayroon na, dagdagan na lang natin ang quantity nito
            existingItem.quantity += quantity;
        } else {
            // Kung bago pa lang, i-add natin sa listahan ng cart
            cart.push({ name, price, quantity });
        }

        // I-reset natin sa "1" ang input box matapos mai-add
        quantityInput.value = 1;

        // I-update natin ang display sa screen
        updateOrderDisplay();
    });
});

// 2. DISPLAY UPDATE FUNCTION: Para ipakita ang mga orders sa kanang bahagi ng screen
function updateOrderDisplay() {
    // Linisin muna natin ang dating listahan
    orderList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        orderList.appendChild(emptyMsg);
        totalAmountSpan.innerText = "0";
        return;
    }

    // Isa-isahing ilabas ang mga order galing sa cart array natin
    cart.forEach((item, index) => {
        const itemSubtotal = item.price * item.quantity;
        total += itemSubtotal;

        const orderItemDiv = document.createElement('div');
        orderItemDiv.className = "p-3 mb-2 bg-light border rounded d-flex justify-content-between align-items-center animate-fade-in";
        orderItemDiv.innerHTML = `
            <div>
                <h6 class="m-0 fw-bold text-dark">${item.name}</h6>
                <small class="text-muted">${item.price} PHP x ${item.quantity}</small>
            </div>
            <div class="d-flex align-items-center gap-3">
                <span class="badge bg-success rounded-pill px-3 py-2">Qty: ${item.quantity}</span>
                <button class="btn btn-sm btn-danger rounded-circle" onclick="removeItem(${index})">×</button>
            </div>
        `;
        orderList.appendChild(orderItemDiv);
    });

    // I-update ang kabuuang halaga o Total Amount
    totalAmountSpan.innerText = total;
}

// FUNCTION: Para makapagtanggal ng item sa order list gamit ang 'x' button
window.removeItem = function(index) {
    cart.splice(index, 1);
    updateOrderDisplay();
}

// 3. PAYMENT AT RECEIPT POP-UP FUNCTION (Ang UI Improvement na hiningi ni sir!)
btnPay.addEventListener('click', function() {
    const total = parseFloat(totalAmountSpan.innerText);
    const cash = parseFloat(cashTenderedInput.value);

    // Magsasagawa tayo ng validation o pagsusuri bago magbayad
    if (total === 0) {
        alert("Your cart is empty! Please add some items first.");
        return;
    }
    if (isNaN(cash) || cash < total) {
        alert("Inadequate cash amount provided. Please try again.");
        return;
    }

    // Kalkulahin ang sukli ng customer
    const change = cash - total;

    // I-generate natin ang magiging anyo ng resibo sa loob ng pop-up modal
    const receiptBody = document.getElementById('receipt-body');
    let itemsHTML = "";
    
    cart.forEach(item => {
        itemsHTML += `
            <div class="d-flex justify-content-between my-1 small">
                <span>${item.name} (x${item.quantity})</span>
                <span>${(item.price * item.quantity)} PHP</span>
            </div>
        `;
    });

    receiptBody.innerHTML = `
        <div class="text-center mb-3 border-bottom pb-2">
            <h4 class="fw-bold m-0" style="color: #3d5a28;">AN-MATCHA CAFÉ</h4>
            <small class="text-muted">Authentic Japanese Tea Experience</small><br>
            <small class="text-muted">Date: ${new Date().toLocaleDateString()} | Time: ${new Date().toLocaleTimeString()}</small>
        </div>
        <div class="border-bottom pb-2 mb-2">
            <h6 class="fw-bold text-secondary mb-2">Items Ordered:</h6>
            ${itemsHTML}
        </div>
        <div class="d-flex justify-content-between fw-bold mb-1">
            <span>Total Amount:</span>
            <span class="text-success">${total} PHP</span>
        </div>
        <div class="d-flex justify-content-between small text-muted mb-1">
            <span>Cash Tendered:</span>
            <span>${cash} PHP</span>
        </div>
        <div class="d-flex justify-content-between fw-bold border-top pt-2">
            <span>Change (Sukli):</span>
            <span class="text-primary">${change} PHP</span>
        </div>
        <div class="text-center mt-4 border-top pt-2">
            <p class="m-0 fw-semibold text-muted small">Arigatou Gozaimasu! 🍵</p>
            <small class="text-muted" style="font-size: 11px;">Please come visit us again.</small>
        </div>
    `;

    // Pagaganahin at ilalabas na natin ang Bootstrap Receipt Modal sa screen
    const receiptModal = new bootstrap.Modal(document.getElementById('receiptModal'));
    receiptModal.show();

    // I-clear natin ang cart pagkatapos magbayad para sa susunod na customer
    cart = [];
    cashTenderedInput.value = "";
    updateOrderDisplay();
});

// 4. SEARCH BAR LOGIC: Isa pang UI Improvement para sa paghahanap ng matcha items
searchBar.addEventListener('input', function() {
    const searchText = this.value.toLowerCase().trim();
    const menuCards = document.querySelectorAll('.menu-item-card');

    menuCards.forEach(card => {
        const itemName = card.getAttribute('data-name').toLowerCase();
        // Kung kasama ang tinype ng user sa pangalan ng produkto, ipapakita ito. Kung hindi, itatago.
        if (itemName.includes(searchText)) {
            card.style.display = "block";
        } else {
            card.style.style.display = "none"; // Pwede ring gamitin ang card.classList.add('d-none')
            card.setAttribute("style", "display: none !important;");
        }
    });
});