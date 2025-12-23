export class Customer {
  constructor({
    id = null,
    name = '',
    phoneNumber = '',
    totalDebt = 0,
    transactions = [],
    createdAt = new Date().toISOString(),
    lastTransactionDate = null,
  }) {
    this.id = id || Date.now().toString();
    this.name = name;
    this.phoneNumber = phoneNumber;
    this.totalDebt = parseFloat(totalDebt);
    this.transactions = transactions || []; // Array of transaction IDs
    this.createdAt = createdAt;
    this.lastTransactionDate = lastTransactionDate;
  }

  static fromJSON(json) {
    return new Customer(json);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      phoneNumber: this.phoneNumber,
      totalDebt: this.totalDebt,
      transactions: this.transactions,
      createdAt: this.createdAt,
      lastTransactionDate: this.lastTransactionDate,
    };
  }

  get formattedTotalDebt() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.totalDebt);
  }

  get hasDebt() {
    return this.totalDebt > 0;
  }

  get debtLevel() {
    if (this.totalDebt <= 0) return 'none';
    if (this.totalDebt < 50000) return 'low';
    if (this.totalDebt <= 100000) return 'medium';
    return 'high';
  }

  addTransaction(transactionId) {
    if (!this.transactions.includes(transactionId)) {
      this.transactions.push(transactionId);
    }
  }

  removeTransaction(transactionId) {
    this.transactions = this.transactions.filter(id => id !== transactionId);
  }

  updateLastTransactionDate(date = new Date().toISOString()) {
    this.lastTransactionDate = date;
  }

  calculateTotalDebt(transactions) {
    let total = 0;
    this.transactions.forEach(transactionId => {
      const transaction = transactions.find(t => t.id === transactionId);
      if (transaction && transaction.paymentStatus === 'hutang') {
        total += transaction.remainingDebt || 0;
      }
    });
    this.totalDebt = total;
    return total;
  }
}
