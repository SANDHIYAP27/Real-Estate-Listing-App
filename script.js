
const localities = [
    "Anna Nagar", "T Nagar", "Velachery", "Adyar",
    "Tambaram", "OMR", "Porur", "Chromepet",
    "Guindy", "Madipakkam"
];

const types = ["apartment", "villa", "plot", "PG"];

let properties = Array.from({ length: 120 }, (_, i) => {
    const bhk = (i % 4) + 1;
    const area = 700 + i * 15;
    const purpose = i % 3 === 0 ? "rent" : "buy";

    return {
        id: "L" + String(i + 1).padStart(3, "0"),
        title: `${bhk} BHK Property`,
        purpose,
        city: "Chennai",
        locality: localities[i % 10],
        type: types[i % 4],
        bhk,
        bathrooms: 2,
        carpetArea: area,
        builtUpArea: area + 200,
        price: 2500000 + i * 150000,
        rentPerMonth: 12000 + i * 500,
        furnishing: ["fully", "semi", "unfurnished"][i % 3],
        parking: i % 3,
        floor: (i % 10) + 1,
        facing: ["East", "West", "North", "South"][i % 4],
        ageYears: i % 15,
        amenities: ["lift", "gym", "security", "parking"],
        images: [],
        verified: i % 2 === 0,
        owner: {
            name: "Property Owner " + (i + 1),
            phone: "98XXXXXX" + String(i).padStart(2, "0"),
            verified: i % 2 === 0
        },
        postedAt: `2026-${String((i % 12) + 1).padStart(2, "0")}-10`
    };
});

let favourites = JSON.parse(
    localStorage.getItem("re:favs") || "[]"
);

let enquiries = JSON.parse(
    localStorage.getItem("re:enquiries") || "[]"
);

let myProperties = JSON.parse(
    localStorage.getItem("re:mine") || "[]"
);

let compareList = [];
let currentResults = [];

// Get all properties
function getAllProperties() {
    return [...properties, ...myProperties];
}

// Indian currency formatting
function fmtINR(n) {
    n = Number(n) || 0;

    if (n >= 10000000)
        return "₹" + (n / 10000000).toFixed(2).replace(/\.00$/, "") + " Cr";

    if (n >= 100000)
        return "₹" + (n / 100000).toFixed(2).replace(/\.00$/, "") + " L";

    return "₹" + n.toLocaleString("en-IN");
}

// Price per square foot
function pricePerSqft(p) {
    return p.builtUpArea
        ? Math.round(p.price / p.builtUpArea)
        : 0;
}

// Search and filter
function searchProperty() {

    const q = document.getElementById("search").value.trim();

    const purpose = document.getElementById("purpose").value;
    const type = document.getElementById("filterType").value;
    const bhk = document.getElementById("filterBHK").value;
    const furnishing = document.getElementById("filterFurnishing").value;
    const min = document.getElementById("minPrice").value;
    const max = document.getElementById("maxPrice").value;
    const verified = document.getElementById("verifiedOnly").checked;

    let result = getAllProperties().filter(p => {

        const price = p.purpose === "rent"
            ? p.rentPerMonth
            : p.price;

        return (!purpose || p.purpose === purpose) &&
            (!type || p.type === type) &&
            (!bhk || p.bhk === Number(bhk)) &&
            (!furnishing || p.furnishing === furnishing) &&
            (!min || price >= Number(min)) &&
            (!max || price <= Number(max)) &&
            (!verified || p.verified) &&
            (
                !q ||
                `${p.title} ${p.locality} ${p.city}`
                    .toLowerCase().includes(q.toLowerCase())
            );
    });

    const sort = document.getElementById("sortBy").value;

    if (sort === "priceAsc") {
        result.sort((a, b) => a.price - b.price);
    } else if (sort === "priceDesc") {
        result.sort((a, b) => b.price - a.price);
    } else if (sort === "newest") {
        result.sort((a, b) =>
            b.postedAt.localeCompare(a.postedAt)
        );
    } else if (sort === "sqft") {
        result.sort((a, b) =>
            pricePerSqft(a) - pricePerSqft(b)
        );
    }

    currentResults = result;
    displayProperties(result);
}

// Display property cards
function displayProperties(list) {

    const container = document.getElementById("propertyList");

    document.getElementById("resultCount").textContent =
        list.length + " Properties Found";

    if (list.length === 0) {
        container.innerHTML = `
            <div class="property-card">
                <h3>No Properties Found</h3>
                <p>Try increasing your budget or clearing filters.</p>
                <button onclick="clearFilters()">Clear Filters</button>
            </div>`;
        return;
    }

    container.innerHTML = list.map(p => `
        <div class="property-card">

            <img src="${p.images[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600'}"
                 alt="Property image">

            <h3>${p.title}</h3>

            <p><b>ID:</b> ${p.id}</p>
            <p><b>Location:</b> ${p.locality}</p>
            <p><b>Type:</b> ${p.type}</p>
            <p><b>BHK:</b> ${p.bhk}</p>
            <p><b>Area:</b> ${p.builtUpArea} sq.ft</p>

            <p><b>Price:</b>
                ${p.purpose === "rent"
                    ? fmtINR(p.rentPerMonth) + "/month"
                    : fmtINR(p.price)}
            </p>

            <p><b>Verified:</b> ${p.verified ? "Yes" : "No"}</p>

            <button onclick="viewProperty('${p.id}')">
                View Details
            </button>

            <button onclick="toggleFavourite('${p.id}')">
                ${favourites.includes(p.id) ? "★ Saved" : "♡ Favourite"}
            </button>

            <button onclick="addCompare('${p.id}')">
                Compare
            </button>

            ${myProperties.some(x => x.id === p.id) ? `
                <button onclick="editProperty('${p.id}')">Edit</button>
                <button onclick="deleteProperty('${p.id}')">Delete</button>
            ` : ""}

        </div>
    `).join("");
}

// Clear filters
function clearFilters() {

    ["search", "filterType", "filterBHK",
     "minPrice", "maxPrice", "filterFurnishing",
     "sortBy", "purpose"].forEach(id => {
        document.getElementById(id).value = "";
    });

    document.getElementById("verifiedOnly").checked = false;

    searchProperty();
}

// View property details
function viewProperty(id) {

    const p = getAllProperties().find(x => x.id === id);

    if (!p) return;

    const price = p.purpose === "rent"
        ? fmtINR(p.rentPerMonth) + "/month"
        : fmtINR(p.price);

    alert(`
PROPERTY DETAILS

Property ID: ${p.id}
Property Name: ${p.title}
Location: ${p.locality}
City: ${p.city}
Price: ${price}
BHK: ${p.bhk}
Bathrooms: ${p.bathrooms}
Area: ${p.builtUpArea} sq.ft
Price per sq.ft: ${fmtINR(pricePerSqft(p))}
Floor: ${p.floor}
Facing: ${p.facing}
Furnishing: ${p.furnishing}
Parking: ${p.parking}
Amenities: ${p.amenities.join(", ")}
    `);
}

// Favourite properties
function toggleFavourite(id) {

    if (favourites.includes(id)) {
        favourites = favourites.filter(x => x !== id);
    } else {
        favourites.push(id);
    }

    localStorage.setItem("re:favs", JSON.stringify(favourites));

    displayProperties(currentResults);

    alert("Favourite list updated!");
}

function showFavourites() {

    const list = getAllProperties().filter(
        p => favourites.includes(p.id)
    );

    const container = document.getElementById("favoriteList");

    container.innerHTML = list.map(p => `
        <div class="property-card">
            <h3>${p.title}</h3>
            <p>${p.locality}</p>
            <p>${fmtINR(p.price)}</p>
            <button onclick="viewProperty('${p.id}')">
                View Details
            </button>
            <button onclick="toggleFavourite('${p.id}');showFavourites()">
                Remove Favourite
            </button>
        </div>
    `).join("") || "<p>No favourite properties saved.</p>";
}

// Compare properties
function addCompare(id) {

    if (compareList.includes(id)) {
        alert("Property already selected!");
        return;
    }

    if (compareList.length >= 4) {
        alert("Only 4 properties can be compared!");
        return;
    }

    compareList.push(id);

    alert("Property added to comparison!");
}

function compareProperties() {

    const selected = getAllProperties().filter(
        p => compareList.includes(p.id)
    );

    if (!selected.length) {
        alert("Please select properties to compare!");
        return;
    }

    const rows = [
        ["Property", p => p.title],
        ["Location", p => p.locality],
        ["BHK", p => p.bhk],
        ["Area", p => p.builtUpArea + " sq.ft"],
        ["Price", p => fmtINR(p.price)],
        ["Price per sq.ft", p => fmtINR(pricePerSqft(p))],
        ["Furnishing", p => p.furnishing],
        ["Parking", p => p.parking]
    ];

    let html = "<table><tr><th>Details</th>";

    selected.forEach(p => {
        html += `<th>${p.title}</th>`;
    });

    html += "</tr>";

    rows.forEach(([label, getValue]) => {

        const values = selected.map(getValue);

        const best = label === "Price per sq.ft"
            ? Math.min(...selected.map(pricePerSqft))
            : null;

        html += `<tr><td>${label}</td>`;

        selected.forEach((p, i) => {

            const highlight =
                label === "Price per sq.ft" &&
                pricePerSqft(p) === best;

            html += `<td ${highlight ? 'style="background:#fce0ec;font-weight:bold"' : ""}>
                ${values[i]} ${highlight ? "★ Best Value" : ""}
            </td>`;
        });

        html += "</tr>";
    });

    html += "</table>";

    document.getElementById("compareResult").innerHTML = html;
}

// EMI calculator
function calculateEMI(principal, annualRate, years) {

    const r = annualRate / 1200;
    const n = years * 12;

    if (principal <= 0 || years <= 0 || annualRate < 0)
        return 0;

    if (r === 0)
        return Math.round(principal / n);

    return Math.round(
        principal * r * Math.pow(1 + r, n) /
        (Math.pow(1 + r, n) - 1)
    );
}

function showEMI() {

    const price = Number(document.getElementById("emiPrice").value);
    const down = Number(document.getElementById("downPayment").value);
    const rate = Number(document.getElementById("interestRate").value);
    const years = Number(document.getElementById("tenure").value);

    if (price <= 0 || down < 0 || down > 100 ||
        rate < 0 || years <= 0) {
        alert("Enter valid EMI details!");
        return;
    }

    const principal = price * (1 - down / 100);
    const monthlyEMI = calculateEMI(principal, rate, years);
    const total = monthlyEMI * years * 12;
    const interest = total - principal;

    document.getElementById("emiResult").innerHTML = `
        <h3>EMI Calculation Result</h3>
        <p>Loan Amount: ${fmtINR(principal)}</p>
        <p>Monthly EMI: ${fmtINR(monthlyEMI)}</p>
        <p>Total Interest: ${fmtINR(interest)}</p>
        <p>Total Payment: ${fmtINR(total)}</p>
    `;
}

// Submit enquiry
function submitEnquiry(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const listingId = document.getElementById("listingId").value.trim();
    const contactTime = document.getElementById("contactTime").value;

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter a valid 10-digit phone number!");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Enter a valid email!");
        return;
    }

    enquiries.push({
        id: Date.now(),
        listingId,
        name,
        phone,
        email,
        message,
        contactTime,
        at: new Date().toISOString()
    });

    localStorage.setItem(
        "re:enquiries",
        JSON.stringify(enquiries)
    );

    alert("Enquiry submitted successfully!");

    document.getElementById("enquiryForm").reset();
}

// Show enquiry history
function showEnquiries() {

    const container = document.getElementById("enquiryHistory");

    container.innerHTML = enquiries.map(e => `
        <div class="enquiry-card">
            <h3>${e.name}</h3>
            <p>Property ID: ${e.listingId}</p>
            <p>Email: ${e.email}</p>
            <p>Message: ${e.message}</p>
            <p>Preferred Time: ${e.contactTime || "Not specified"}</p>
            <p>Date: ${new Date(e.at).toLocaleDateString()}</p>
        </div>
    `).join("") || "<p>No enquiries found.</p>";
}

// Add property
function addProperty(event) {

    event.preventDefault();

    const name = document.getElementById("propertyName").value.trim();
    const location = document.getElementById("location").value.trim();
    const price = Number(document.getElementById("price").value);
    const bhk = Number(document.getElementById("bhk").value);
    const area = Number(document.getElementById("area").value);
    const purpose = document.getElementById("propertyPurpose").value;

    const file = document.getElementById("propertyImage").files[0];

    if (!name || !location || price <= 0 || bhk <= 0 || area <= 0) {
        alert("Enter valid property details!");
        return;
    }

    function saveListing(image) {

        const p = {
            id: "M" + Date.now(),
            title: name,
            purpose,
            city: "Chennai",
            locality: location,
            type: "apartment",
            bhk,
            bathrooms: 1,
            carpetArea: area,
            builtUpArea: area,
            price: purpose === "buy" ? price : 0,
            rentPerMonth: purpose === "rent" ? price : null,
            furnishing: "semi",
            parking: 1,
            floor: 1,
            facing: "East",
            ageYears: 0,
            amenities: ["parking", "security"],
            images: image ? [image] : [],
            verified: false,
            owner: {
                name: "My Listing",
                phone: "Not provided",
                verified: false
            },
            postedAt: new Date().toISOString().slice(0, 10)
        };

        myProperties.push(p);

        localStorage.setItem(
            "re:mine",
            JSON.stringify(myProperties)
        );

        document.getElementById("addPropertyForm").reset();

        searchProperty();

        alert("Property added successfully!");
    }

    if (file) {

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file!");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image must be smaller than 2 MB!");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => saveListing(reader.result);

        reader.readAsDataURL(file);

    } else {
        saveListing("");
    }
}

// Edit property
function editProperty(id) {

    const p = myProperties.find(x => x.id === id);

    if (!p) return;

    const newPrice = prompt(
        "Enter updated price:",
        p.purpose === "rent" ? p.rentPerMonth : p.price
    );

    if (newPrice === null) return;

    const price = Number(newPrice);

    if (!Number.isFinite(price) || price <= 0) {
        alert("Enter a valid price!");
        return;
    }

    if (p.purpose === "rent") {
        p.rentPerMonth = price;
    } else {
        p.price = price;
    }

    localStorage.setItem("re:mine", JSON.stringify(myProperties));

    searchProperty();

    alert("Property updated successfully!");
}

// Delete property
function deleteProperty(id) {

    if (!confirm("Are you sure you want to delete this property?"))
        return;

    myProperties = myProperties.filter(p => p.id !== id);

    localStorage.setItem("re:mine", JSON.stringify(myProperties));

    searchProperty();

    alert("Property deleted successfully!");
}

// Initial loading
document.addEventListener("DOMContentLoaded", () => {

    searchProperty();

    console.log("Real Estate Listing App Started!");

    console.log("Total Demo Properties:", getAllProperties().length);

});
