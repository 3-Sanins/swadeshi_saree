const firebaseConfig = {
  apiKey: "AIzaSyCA_H8mTHSPGKZxmadwDAHZfEcS3pqvLMY",
  authDomain: "swadeshi-84d03.firebaseapp.com",
  databaseURL: "https://swadeshi-84d03-default-rtdb.firebaseio.com",
  projectId: "swadeshi-84d03",
  storageBucket: "swadeshi-84d03.firebasestorage.app",
  messagingSenderId: "1047926315874",
  appId: "1:1047926315874:web:1a20eca775794903aaaa3b"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
let PRODUCTS_FROM_DB = {};

async function loadall(){

    const snap = await db.ref("products").get();
    const all = snap.val();
    PRODUCTS_FROM_DB = all;

}


async function smartLocalSearch(query, products) {
    const productList = Object.entries(products).map(([id, p]) => ({
        id,
        ...p
    }));

    const q = query.toLowerCase().trim();
    const words = q.split(" ").filter(Boolean);

    return productList
        .map(p => {
            const cat = (p.category || "").toLowerCase();
            const title = (p.title || "").toLowerCase();
            const desc = (p.description || "").toLowerCase();
            const tags = (p.tags || []).map(t => t.toLowerCase());

            // 1️⃣ TAG strict matching: every search word must be found in some tag
            const tagMatch = words.every(w =>
                tags.some(tag => tag.includes(w))
            );

            // 2️⃣ Category match (priority boost)
            const categoryMatch = cat.includes(q);

            // 3️⃣ Title/Desc fallback
            const textMatch =
                title.includes(q) ||
                desc.includes(q);

            // 4️⃣ Decide if product qualifies
            const qualifies = tagMatch || categoryMatch || textMatch;

            if (!qualifies) return null;

            // 5️⃣ Calculate score → higher score = better match
            let score = 0;
            if (categoryMatch) score += 3;
            if (tagMatch) score += 5;
            if (textMatch) score += 2;

            return { ...p, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)  // best results at top
        .map(p => p.id);
}

async function handleSearchClick() {
    const q = document.getElementById("searchInput").value.trim();
    if (!q) return;

    // Step 1: search run karo
    const ids = await smartLocalSearch(q, PRODUCTS_FROM_DB);

    // Step 2: IDs localStorage me save karo
    localStorage.setItem("searchResults", JSON.stringify(ids));

    // Step 3: search result page open
    window.location.href = "searched_results.html?ids=" + ids.join(",");

}


async function categoryMatch(category) {


    // Step 1: search run karo
    const ids = await smartLocalSearch(category, PRODUCTS_FROM_DB);

    // Step 2: IDs localStorage me save karo
    localStorage.setItem("searchResults", JSON.stringify(ids));

    // Step 3: search result page open
    window.location.href = "searched_results.html?ids=" + ids.join(",");

}




loadall();
