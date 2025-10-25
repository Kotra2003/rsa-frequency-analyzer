let n, phi, d, e, p, q;
let freqChart;

// --- RSA math helpers ---
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function modInverse(e, phi) {
  for (let i = 1; i < phi; i++) {
    if ((e * i) % phi === 1) return i;
  }
  return null;
}

function generateKeys() {
  p = parseInt(document.getElementById("p").value);
  q = parseInt(document.getElementById("q").value);
  e = parseInt(document.getElementById("e").value);

  n = p * q;
  phi = (p - 1) * (q - 1);
  d = modInverse(e, phi);

  if (!d) {
    alert("Invalid e. Choose another e that is coprime with φ.");
    return;
  }

  document.getElementById("key-output").innerHTML = `
    <p>n = ${n}</p>
    <p>φ(n) = ${phi}</p>
    <p>d = ${d}</p>
  `;
}

// --- Encryption ---
function encryptMessage() {
  const text = document.getElementById("plaintext").value.toUpperCase().replace(/[^A-Z]/g, "");
  if (!text) return alert("Enter text first!");

  const nums = text.split("").map(ch => ch.charCodeAt(0) - 65);
  const encryptedNums = nums.map(num => modExp(num, e, n));
  const cipher = encryptedNums.join(" ");
  document.getElementById("ciphertext").value = cipher;
}

function modExp(base, exp, mod) {
  let result = 1;
  base = base % mod;
  while (exp > 0) {
    if (exp % 2 === 1) result = (result * base) % mod;
    exp = Math.floor(exp / 2);
    base = (base * base) % mod;
  }
  return result;
}

// --- Decryption ---
function decryptMessage() {
  const cipherText = document.getElementById("ciphertext").value.trim();
  if (!cipherText) return alert("No ciphertext found.");

  const nums = cipherText.split(" ").map(Number);
  const decryptedNums = nums.map(num => modExp(num, d, n));
  const decrypted = decryptedNums.map(num => String.fromCharCode(num + 65)).join("");
  document.getElementById("decrypted").value = decrypted;
}

// --- Frequency analysis ---
function analyzeFrequency() {
  const cipherText = document.getElementById("ciphertext").value.trim();
  if (!cipherText) return alert("No ciphertext to analyze.");

  const nums = cipherText.split(" ").map(Number);
  const counts = {};
  for (const n of nums) counts[n] = (counts[n] || 0) + 1;

  const labels = Object.keys(counts);
  const data = Object.values(counts);

  if (freqChart) freqChart.destroy();

  const ctx = document.getElementById("freqChart").getContext("2d");
  freqChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Frequency of Cipher Values",
          data,
          borderWidth: 1,
          backgroundColor: "rgba(52, 152, 219, 0.7)"
        }
      ]
    },
    options: {
      scales: { y: { beginAtZero: true } }
    }
  });
}
