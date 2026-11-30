// Campus Lost and Found frontend
// These API addresses match the existing Express backend.
const API_BASE_URL = "https://campus-lost-and-found-api-jirk.onrender.com/api";
const ITEMS_API = API_BASE_URL + "/items";
const LOGIN_API = API_BASE_URL + "/auth/login";
const REPORT_API = API_BASE_URL + "/items";

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

const itemsContainer = document.getElementById("itemsContainer");
const itemsMessage = document.getElementById("itemsMessage");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const searchButton = document.getElementById("searchButton");
const refreshButton = document.getElementById("refreshButton");

const reportForm = document.getElementById("reportForm");
const reportMessage = document.getElementById("reportMessage");
const reportButton = document.getElementById("reportButton");

// Show the dashboard only after login.
function showDashboard() {
    loginPage.hidden = true;
    dashboardPage.hidden = false;

    const userName = sessionStorage.getItem("userName") || "Student";
    document.getElementById("welcomeName").textContent = userName;

    loadItems();
}

function showLogin() {
    dashboardPage.hidden = true;
    loginPage.hidden = false;
}

// Safely create text elements for item cards.
function addText(parent, tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text || "";
    parent.appendChild(element);
    return element;
}

function makeImagePlaceholder() {
    const placeholder = document.createElement("div");
    placeholder.className = "image-placeholder";
    placeholder.innerHTML = `
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <rect x="5" y="8" width="38" height="32" rx="5" stroke="currentColor" stroke-width="2"/>
            <circle cx="18" cy="19" r="4" stroke="currentColor" stroke-width="2"/>
            <path d="m8 35 11-10 7 6 5-5 9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    return placeholder;
}

function displayItems(items) {
    itemsContainer.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
        itemsMessage.textContent = "No items found for this search.";
        return;
    }

    itemsMessage.textContent = items.length + (items.length === 1 ? " item found." : " items found.");

    items.forEach(function(item) {
        const card = document.createElement("article");
        card.className = "item-card";

        const imageWrap = document.createElement("div");
        imageWrap.className = "item-image-wrap";

        if (item.image) {
            const image = document.createElement("img");
            image.className = "item-image";
            image.src = item.image;
            image.alt = item.itemName || "Reported item";
            image.loading = "lazy";
            image.onerror = function() {
                image.replaceWith(makeImagePlaceholder());
            };
            imageWrap.appendChild(image);
        } else {
            imageWrap.appendChild(makeImagePlaceholder());
        }

        const content = document.createElement("div");
        content.className = "item-card-content";

        const top = document.createElement("div");
        top.className = "item-card-top";

        const listingType = String(item.listingType || "").toLowerCase();
        addText(
            top,
            "span",
            "item-type " + (listingType === "found" ? "type-found" : "type-lost"),
            listingType || "item"
        );

        const status = String(item.status || "active").toLowerCase();
        const statusClass = status === "claimed" ? "status-claimed" :
            status === "pending" ? "status-pending" : "status-active";

        addText(top, "span", "item-status " + statusClass, status);

        content.appendChild(top);
        addText(content, "h3", "", item.itemName || "Unnamed item");
        addText(content, "p", "item-description", item.description || "No description provided.");

        const meta = document.createElement("div");
        meta.className = "item-meta";

        addText(meta, "span", "", "Category: " + (item.category || "Not specified"));
        addText(meta, "span", "", "Location: " + (item.location || "Not specified"));

        let formattedDate = "Not specified";

        if (item.date) {
            const parsedDate = new Date(item.date);

            if (!Number.isNaN(parsedDate.getTime())) {
                formattedDate = parsedDate.toLocaleDateString();
            }
        }

        addText(meta, "span", "", "Date: " + formattedDate);

        content.appendChild(meta);
        card.appendChild(imageWrap);
        card.appendChild(content);
        itemsContainer.appendChild(card);
    });
}

function updateDashboardCounts(items) {
    const total = items.length;

    const lost = items.filter(function(item) {
        return String(item.listingType).toLowerCase() === "lost";
    }).length;

    const found = items.filter(function(item) {
        return String(item.listingType).toLowerCase() === "found";
    }).length;

    const active = items.filter(function(item) {
        return String(item.status || "active").toLowerCase() === "active";
    }).length;

    // Pending is counted only if the backend actually returns this status.
    const pending = items.filter(function(item) {
        return String(item.status || "").toLowerCase() === "pending";
    }).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("lostCount").textContent = lost;
    document.getElementById("foundCount").textContent = found;
    document.getElementById("activeCount").textContent = active;
    document.getElementById("pendingCount").textContent = pending;
}

async function loadItems() {
    itemsMessage.textContent = "Loading items...";
    itemsContainer.innerHTML = "";

    const search = searchInput.value.trim();
    const category = categoryFilter.value;
    const listingType = typeFilter.value;

    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (category) params.append("category", category);
    if (listingType) params.append("listingType", listingType);

    try {
        // First fetch all items for accurate dashboard totals.
        const allResponse = await fetch(ITEMS_API);
        const allData = await allResponse.json();

        if (!allResponse.ok) {
            throw new Error(allData.message || "Unable to retrieve items.");
        }

        const allItems = Array.isArray(allData.items) ? allData.items : [];

        updateDashboardCounts(allItems);

        // Apply filters to the cards, not to the summary totals.
        let visibleItems = allItems;

        if (search || category || listingType) {
            const filteredResponse = await fetch(ITEMS_API + "?" + params.toString());
            const filteredData = await filteredResponse.json();

            if (!filteredResponse.ok) {
                throw new Error(filteredData.message || "Unable to filter items.");
            }

            visibleItems = Array.isArray(filteredData.items) ? filteredData.items : [];
        }

        displayItems(visibleItems);

    } catch (error) {
        itemsMessage.textContent = "Unable to load items. Please check that the backend server is running.";
        console.error("Loading items failed:", error);
    }
}

// Student login
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch(LOGIN_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed. Please check your details.");
        }

        // Save the login details for this browser tab session.
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("userName", data.user.name);
        sessionStorage.setItem("userRole", data.user.role);

        loginForm.reset();
        showDashboard();

    } catch (error) {
        loginMessage.textContent = error.message || "Login failed. Please check the server.";

    } finally {
        loginButton.disabled = false;
        loginButton.innerHTML = 'Sign in <span aria-hidden="true">→</span>';
    }
});

// Search and refresh
searchButton.addEventListener("click", loadItems);
refreshButton.addEventListener("click", loadItems);

searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        loadItems();
    }
});

categoryFilter.addEventListener("change", loadItems);
typeFilter.addEventListener("change", loadItems);

// Report an item using the existing protected POST /api/items endpoint.
reportForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    reportMessage.textContent = "";

    const token = sessionStorage.getItem("token");

    if (!token) {
        showLogin();
        loginMessage.textContent = "Please sign in before reporting an item.";
        return;
    }

    reportButton.disabled = true;
    reportButton.textContent = "Submitting...";

    const item = {
        itemName: document.getElementById("reportItemName").value.trim(),
        listingType: document.getElementById("reportType").value,
        category: document.getElementById("reportCategory").value,
        description: document.getElementById("reportDescription").value.trim(),
        location: document.getElementById("reportLocation").value.trim(),
        date: document.getElementById("reportDate").value,
        image: document.getElementById("reportImage").value.trim()
    };

    try {
        const response = await fetch(REPORT_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(item)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not submit the report.");
        }

        reportMessage.style.color = "#48c9a1";
        reportMessage.textContent = data.message || "Item reported successfully.";

        reportForm.reset();
        loadItems();

        document.getElementById("itemsSection").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        reportMessage.style.color = "#f17d88";
        reportMessage.textContent = error.message || "Report submission failed.";

    } finally {
        reportButton.disabled = false;
        reportButton.innerHTML = 'Submit report <span aria-hidden="true">→</span>';
    }
});

// Logout
document.getElementById("logoutButton").addEventListener("click", function() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userName");
    sessionStorage.removeItem("userRole");

    showLogin();
});

// Restore the dashboard if the user is still logged in in this tab.
if (sessionStorage.getItem("token")) {
    showDashboard();
} else {
    showLogin();
}

// Submit a claim
const claimForm = document.getElementById("claimForm");

if (claimForm) {
    claimForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        


        const itemId = document.getElementById("claimItemId").value;
        const claimDescription = document.getElementById("claimDescription").value;
        const token = sessionStorage.getItem("token");

        const claimMessage = document.getElementById("claimMessage");

        if (!token) {
            claimMessage.textContent = "Please login before submitting a claim.";
            return;
        }

        try {
            const response = await fetch("https://campus-lost-and-found-api-jirk.onrender.com/api/claims", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    itemId: itemId,
                    claimDescription: claimDescription
                })
            });

            const data = await response.json();

           
if (response.ok) {
    claimMessage.textContent = "Claim submitted successfully! Your claim is pending review.";
    claimForm.reset();

} else if (response.status === 409) {
    claimMessage.textContent = "You have already submitted a claim for this item. Your claim is pending review.";

} else {
    claimMessage.textContent = data.message || "Unable to submit claim.";
} 

        } catch (error) {
            claimMessage.textContent = "Server connection failed.";
            console.log(error);
        }
    });

}

// Load Admin Dashboard statistics
const adminDashboard = document.getElementById("adminDashboard");

if (adminDashboard) {
    const userRole = sessionStorage.getItem("userRole");

    if (userRole === "admin") {
        loadAdminDashboard();
          loadAdminClaims();
    } else {
        adminDashboard.style.display = "none";
    }
}

async function loadAdminDashboard() {
    const token = sessionStorage.getItem("token");
    const adminMessage = document.getElementById("adminMessage");

    try {
        const response = await fetch(
            "https://campus-lost-and-found-api-jirk.onrender.com/api/dashboard/admin",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            adminMessage.textContent = data.message || "Unable to load dashboard.";
            return;
        }

        document.getElementById("totalUsers").textContent = data.totalUsers;
        document.getElementById("totalItems").textContent = data.totalItems;
        document.getElementById("activeItems").textContent = data.activeItems;
        document.getElementById("claimedItems").textContent = data.claimedItems;
        document.getElementById("totalClaims").textContent = data.totalClaims;
        document.getElementById("pendingClaims").textContent = data.pendingClaims;
        document.getElementById("approvedClaims").textContent = data.approvedClaims;
        document.getElementById("rejectedClaims").textContent = data.rejectedClaims;

    } catch (error) {
        adminMessage.textContent = "Server connection failed.";
        console.log(error);
    }
}

// Load all claims for the admin
async function loadAdminClaims() {
    const token = sessionStorage.getItem("token");
    const adminClaims = document.getElementById("adminClaims");

    try {
        const response = await fetch(
            "https://campus-lost-and-found-api-jirk.onrender.com/api/claims",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            adminClaims.textContent = data.message || "Unable to load claims.";
            return;
        }

        adminClaims.innerHTML = "";

        data.claims.forEach(function(claim) {
            const card = document.createElement("div");
            card.className = "admin-claim-card";


            const itemName = document.createElement("h4");
            itemName.textContent = claim.item.itemName;

            const studentName = document.createElement("p");
            studentName.textContent = "Claimed by: " + claim.claimedBy.name;

            const description = document.createElement("p");
            description.textContent = "Reason: " + claim.claimDescription;

            const status = document.createElement("p");
            status.textContent = "Status: " + claim.status;
            status.className = "claim-status";

            card.appendChild(itemName);
            card.appendChild(studentName);
            card.appendChild(description);
            card.appendChild(status);

// Create Approve button
const approveButton = document.createElement("button");
approveButton.textContent = "Approve";
approveButton.style.backgroundColor = "#15803d";
approveButton.style.color = "white";
approveButton.style.padding = "10px 16px";
approveButton.style.border = "none";
approveButton.style.borderRadius = "6px";
approveButton.style.marginRight = "10px";

// Create Reject button
const rejectButton = document.createElement("button");
rejectButton.textContent = "Reject";
rejectButton.style.backgroundColor = "#dc2626";
rejectButton.style.color = "white";
rejectButton.style.padding = "10px 16px";
rejectButton.style.border = "none";
rejectButton.style.borderRadius = "6px";
approveButton.addEventListener("click", function() {
    updateClaimStatus(claim._id, "approved");
});

rejectButton.addEventListener("click", function() {
    updateClaimStatus(claim._id, "rejected");
});

// Add buttons only for pending claims
if (claim.status === "pending") {
    card.appendChild(approveButton);
    card.appendChild(rejectButton);
}


            card.style.padding = "15px";
            card.style.border = "1px solid #dddddd";
            card.style.borderRadius = "8px";

            adminClaims.appendChild(card);
        });

    } catch (error) {
        adminClaims.textContent = "Unable to connect to the server.";
        console.log(error);
    }
}

// Update a claim status
async function updateClaimStatus(claimId, newStatus) {
    const token = sessionStorage.getItem("token");

    try {
        const response = await fetch(
            "https://campus-lost-and-found-api-jirk.onrender.com/api/claims/" + claimId,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (response.ok) {
            alert("Claim " + newStatus + " successfully!");
            loadAdminDashboard();
            loadAdminClaims();
        } else {
            alert(data.message || "Unable to update claim.");
        }

    } catch (error) {
        alert("Server connection failed.");
        console.log(error);
    }
}

// Load Student Dashboard
const studentDashboard = document.getElementById("studentDashboard");

if (studentDashboard) {
    const userRole = sessionStorage.getItem("userRole");

    if (userRole === "student") {
        loadStudentDashboard();
    } else {
        studentDashboard.style.display = "none";
    }
}

async function loadStudentDashboard() {
    const token = sessionStorage.getItem("token");
    const studentMessage = document.getElementById("studentMessage");

    try {
        const response = await fetch(
            "https://campus-lost-and-found-api-jirk.onrender.com/api/dashboard/my",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            studentMessage.textContent = data.message || "Unable to load dashboard.";
            return;
        }

        document.getElementById("myTotalItems").textContent =
            data.totalItemsReported;

        document.getElementById("myTotalClaims").textContent =
            data.totalClaimsSubmitted;

// Display student's reported items
const myItems = document.getElementById("myItems");
myItems.innerHTML = "";

data.myItems.forEach(function(item) {
    const card = document.createElement("div");

    card.style.padding = "15px";
    card.style.backgroundColor = "#f1f5f9";
    card.style.border = "1px solid #cbd5e1";
    card.style.borderRadius = "8px";

    card.innerHTML = `
        <h4>${item.itemName}</h4>
        <p>Category: ${item.category}</p>
        <p>Location: ${item.location}</p>
        <p>Type: ${item.listingType}</p>
        <p>Status: ${item.status}</p>
    `;

    myItems.appendChild(card);
});

// Display student's submitted claims
const myClaims = document.getElementById("myClaims");
myClaims.innerHTML = "";

data.myClaims.forEach(function(claim) {
    const card = document.createElement("div");

    card.style.padding = "15px";
    card.style.backgroundColor = "#f1f5f9";
    card.style.border = "1px solid #cbd5e1";
    card.style.borderRadius = "8px";

    card.innerHTML = `
        <h4>${claim.item ? claim.item.itemName : "Item unavailable"}</h4>
        <p>Reason: ${claim.claimDescription}</p>
        <p>Status: ${claim.status}</p>
    `;

    myClaims.appendChild(card);
});


    } catch (error) {
        studentMessage.textContent = "Server connection failed.";
        console.log(error);
    }
}




