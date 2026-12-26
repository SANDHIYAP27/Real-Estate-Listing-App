
let properties = [
    {
        name: "Luxury House",
        location: "Chennai",
        price: 7500000,
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c"
    },
    {
        name: "Modern Apartment",
        location: "Coimbatore",
        price: 4500000,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"
    },
    {
        name: "Beautiful Villa",
        location: "Bangalore",
        price: 12000000,
        image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811"
    }
];

let favorites = [];

function displayProperties(data) {
    let list = document.getElementById("propertyList");
    list.innerHTML = "";

    data.forEach((p) => {
        let index = properties.indexOf(p);

        list.innerHTML += `
        <div class="card">
            <img src="${p.image}" alt="${p.name}">
            <h3>${p.name}</h3>
            <p>Location: ${p.location}</p>
            <p class="price">₹${p.price.toLocaleString("en-IN")}</p>

            <button class="favorite"
                onclick="toggleFavorite(${index})">
                ${favorites.includes(p) ? "♥ Saved" : "♡ Favourite"}
            </button>

            <button class="edit"
                onclick="editProperty(${index})">
                Edit
            </button>

            <button class="delete"
                onclick="deleteProperty(${index})">
                Delete
            </button>
        </div>`;
    });
}

function searchProperty() {
    let value = document.getElementById("search")
        .value.toLowerCase();

    let result = properties.filter(p =>
        p.location.toLowerCase().includes(value)
    );

    displayProperties(result);
}

function addProperty() {
    let name = document.getElementById("name").value;
    let location = document.getElementById("location").value;
    let price = Number(document.getElementById("price").value);
    let image = document.getElementById("image").value;

    if (!name || !location || price <= 0 || !image) {
        alert("Please enter all property details");
        return;
    }

    properties.push({
        name,
        location,
        price,
        image
    });

    displayProperties(properties);
    alert("Property Added Successfully!");

    document.getElementById("name").value = "";
    document.getElementById("location").value = "";
    document.getElementById("price").value = "";
    document.getElementById("image").value = "";
}

function editProperty(index) {
    let p = properties[index];

    let name = prompt("Enter Property Name", p.name);
    if (name === null) return;

    let location = prompt("Enter Location", p.location);
    if (location === null) return;

    let price = prompt("Enter Price", p.price);
    if (price === null) return;

    if (!name.trim() || !location.trim() ||
        !Number.isFinite(Number(price)) || Number(price) <= 0) {
        alert("Please enter valid details");
        return;
    }

    p.name = name.trim();
    p.location = location.trim();
    p.price = Number(price);

    displayProperties(properties);
}

function deleteProperty(index) {
    if (confirm("Are you sure you want to delete?")) {
        favorites = favorites.filter(p => p !== properties[index]);
        properties.splice(index, 1);
        displayProperties(properties);
    }
}

function toggleFavorite(index) {
    let p = properties[index];

    if (favorites.includes(p)) {
        favorites = favorites.filter(item => item !== p);
    } else {
        favorites.push(p);
    }

    displayProperties(properties);
}

displayProperties(properties);
