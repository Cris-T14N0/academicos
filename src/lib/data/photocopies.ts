export const photocopies = {
  studentNumber: "2025001",
  initialBalance: 1,
  entity: "21345",
  prices: [
    { format: "A4", colour: "Preto", price: "2 cêntimos", impact: "Retira 1 cópia ao saldo" },
    { format: "A4", colour: "Cor", price: "10 cêntimos", impact: "Retira 5 cópias ao saldo" },
    { format: "A3", colour: "Preto", price: "4 cêntimos", impact: "Retira 2 cópias ao saldo" },
    { format: "A3", colour: "Cor", price: "20 cêntimos", impact: "Retira 10 cópias ao saldo" },
  ],
  options: [
    { value: 1, credits: 50, label: "1 € — 50 cópias A4 preto" },
    { value: 2, credits: 100, label: "2 € — 100 cópias A4 preto" },
    { value: 5, credits: 250, label: "5 € — 250 cópias A4 preto" },
    { value: 10, credits: 500, label: "10 € — 500 cópias A4 preto" },
  ],
};
