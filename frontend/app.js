window.addEventListener("DOMContentLoaded", () => {

  // 🔐 ВАЖНО: адрес контракта в Sepolia
  const contractAddress = "0xB7b6a8d2fd87DF614bdd3E519Ed683578577D9db";

  // Sepolia chainId
  const SEPOLIA_CHAIN_ID = 11155111;

  const abi = [
    "function projectName() view returns (string)",
    "function description() view returns (string)",
    "function goal() view returns (uint256)",
    "function totalFunds() view returns (uint256)",
    "function owner() view returns (address)",
    "function fund() payable",
    "function withdraw()",
    "function refund()"
  ];

  const connectBtn = document.getElementById("connectBtn");
  const fundBtn = document.getElementById("fundBtn");
  const withdrawBtn = document.getElementById("withdrawBtn");
  const refundBtn = document.getElementById("refundBtn");

  const projectNameEl = document.getElementById("projectName");
  const descriptionEl = document.getElementById("description");
  const goalEl = document.getElementById("goal");
  const totalFundsEl = document.getElementById("totalFunds");
  const ownerEl = document.getElementById("owner");
  const amountInput = document.getElementById("amount");
  const progressFill = document.getElementById("progress");

  let provider;
  let signer;
  let contract;
  let userAddress;

  // по умолчанию скрываем withdraw
  withdrawBtn.style.display = "none";

  // 🔌 CONNECT
  connectBtn.onclick = async () => {
    try {
      if (!window.ethereum) {
        alert("MetaMask не найден");
        return;
      }

      provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const network = await provider.getNetwork();

      // 🔥 КРИТИЧЕСКАЯ ПРОВЕРКА СЕТИ
      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        alert("Переключите MetaMask на сеть Sepolia");
        return;
      }

      signer = await provider.getSigner();
      userAddress = await signer.getAddress();

      contract = new ethers.Contract(contractAddress, abi, signer);

      console.log("Connected to contract:", contractAddress);
      console.log("User address:", userAddress);

      connectBtn.innerText = "MetaMask подключён";

      await loadData();

    } catch (error) {
      console.error(error);
      alert("Ошибка подключения MetaMask");
    }
  };

  // 📦 LOAD DATA
  async function loadData() {
    try {
      const name = await contract.projectName();
      const desc = await contract.description();
      const goal = await contract.goal();
      const total = await contract.totalFunds();
      const owner = await contract.owner();

      console.log("Contract data:", { name, desc });

      projectNameEl.innerText = name;
      descriptionEl.innerText = desc;

      const goalEth = ethers.formatEther(goal);
      const totalEth = ethers.formatEther(total);

      goalEl.innerText = goalEth;
      totalFundsEl.innerText = totalEth;
      ownerEl.innerText = owner;

      const percent =
        (parseFloat(totalEth) / parseFloat(goalEth)) * 100;

      progressFill.style.width = Math.min(percent, 100) + "%";

      // 👑 OWNER LOGIC
      if (userAddress.toLowerCase() === owner.toLowerCase()) {
        withdrawBtn.style.display = "block";
      } else {
        withdrawBtn.style.display = "none";
      }

    } catch (error) {
      console.error("Ошибка loadData:", error);
    }
  }

  // 💸 FUND
  fundBtn.onclick = async () => {
    try {
      const amount = amountInput.value;

      if (!amount || amount <= 0) {
        alert("Введите сумму");
        return;
      }

      const tx = await contract.fund({
        value: ethers.parseEther(amount)
      });

      await tx.wait();
      await loadData();

    } catch (error) {
      console.error(error);
      alert("Ошибка пожертвования");
    }
  };

  // 🏦 WITHDRAW (owner only)
  withdrawBtn.onclick = async () => {
    try {
      const tx = await contract.withdraw();
      await tx.wait();
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Ошибка вывода средств");
    }
  };

  // 🔁 REFUND
  refundBtn.onclick = async () => {
    try {
      const tx = await contract.refund();
      await tx.wait();
      await loadData();
    } catch (error) {
      console.error(error);
      alert("Ошибка возврата средств");
    }
  };

});
