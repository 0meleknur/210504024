// app.js - Ödev uyumlu ve sıfır kontrolü eklenmiş
document.addEventListener("DOMContentLoaded", () => {
    console.log("DOM ready. window.ethereum:", !!window.ethereum);
    console.log("typeof ethers (should not be undefined):", typeof ethers);

    // UI elemanları
    const connectBtn = document.getElementById("connectButton");
    const incBtn = document.getElementById("incrementButton");
    const decBtn = document.getElementById("decrementButton");
    const resetBtn = document.getElementById("resetButton");
    const countSpan = document.getElementById("countValue");

    // İlk başta butonları pasif yap (bağlanana kadar)
    [incBtn, decBtn, resetBtn].forEach(b => b.disabled = true);

    let provider;
    let signer;
    let contract;

    // Ödev kontrat adresi ve ABI
    const contractAddress = "0xE99FAa2Ebfb21b3dD065B9E7B12fCA611DeFf536";
    const abi = [
        "function count() view returns (uint256)",
        "function increment()",
        "function decrement()",
        "function reset()"
    ];

    connectBtn.onclick = async () => {
        if (!window.ethereum) {
            alert("Metamask yüklü değil veya window.ethereum bulunamadı.");
            console.error("window.ethereum undefined");
            return;
        }

        if (typeof ethers === "undefined") {
            alert("Ethers.js yüklenmemiş. Konsolu kontrol et.");
            console.error("ethers is undefined - CDN yüklenmemiş olabilir.");
            return;
        }

        try {
            provider = new ethers.providers.Web3Provider(window.ethereum);
            await provider.send("eth_requestAccounts", []);
            signer = provider.getSigner();
            contract = new ethers.Contract(contractAddress, abi, signer);

            [incBtn, decBtn, resetBtn].forEach(b => b.disabled = false);

            alert("Wallet Connected!");
            await updateCount();
        } catch (err) {
            console.error("Connect error:", err);
            alert("Connection failed — konsola bakın (F12).");
        }
    };

    async function updateCount() {
        if (!contract) return;
        try {
            const value = await contract.count();
            countSpan.innerText = value.toString();
        } catch (err) {
            console.error("updateCount error:", err);
        }
    }

    incBtn.onclick = async () => {
        if (!contract) { alert("Önce wallet bağlayın."); return; }
        try {
            const tx = await contract.increment();
            console.log("increment tx sent:", tx.hash);
            await tx.wait();
            await updateCount();
        } catch (err) {
            console.error("increment error:", err);
            alert("increment hatası — konsolu kontrol et.");
        }
    };

    decBtn.onclick = async () => {
        if (!contract) { alert("Önce wallet bağlayın."); return; }
        try {
            const current = await contract.count();
            if (current.toNumber() === 0) {
                alert("Count zaten 0, daha fazla azaltamazsın!");
                return;
            }
            const tx = await contract.decrement();
            console.log("decrement tx sent:", tx.hash);
            await tx.wait();
            await updateCount();
        } catch (err) {
            console.error("decrement error:", err);
            alert("decrement hatası — konsolu kontrol et.");
        }
    };

    resetBtn.onclick = async () => {
        if (!contract) { alert("Önce wallet bağlayın."); return; }
        try {
            const tx = await contract.reset();
            console.log("reset tx sent:", tx.hash);
            await tx.wait();
            await updateCount();
        } catch (err) {
            console.error("reset error:", err);
            alert("reset hatası — konsolu kontrol et.");
        }
    };
});
