export const TransactionType = {
  PULSA: 'pulsa',
  DATA: 'data',
  TOKEN: 'token',
  EWALLET: 'ewallet',
  OTHER: 'other',
};

export const TransactionLabels = {
  [TransactionType.PULSA]: 'Pulsa',
  [TransactionType.DATA]: 'Data',
  [TransactionType.TOKEN]: 'Token PLN',
  [TransactionType.EWALLET]: 'E-Wallet',
  [TransactionType.OTHER]: 'Lainnya',
};

export const TransactionIcons = {
  [TransactionType.PULSA]: 'cellphone',
  [TransactionType.DATA]: 'wifi',
  [TransactionType.TOKEN]: 'lightning-bolt',
  [TransactionType.EWALLET]: 'wallet',
  [TransactionType.OTHER]: 'cash-multiple',
};

export const PaymentStatus = {
  LUNAS: 'lunas',
  HUTANG: 'hutang',
};

export const PaymentStatusLabels = {
  [PaymentStatus.LUNAS]: 'Lunas',
  [PaymentStatus.HUTANG]: 'Hutang',
};

export class Transaction {
  constructor({
    id = null,
    type = TransactionType.PULSA,
    phoneNumber = '',
    productName = '',
    sellingPrice = 0,
    costPrice = 0,
    profit = 0,
    paymentStatus = PaymentStatus.LUNAS,
    customerName = '',
    paidAmount = 0,
    remainingDebt = 0,
    date = new Date().toISOString(),
  }) {
    this.id = id || Date.now().toString();
    this.type = type;
    this.phoneNumber = phoneNumber;
    this.productName = productName;
    this.sellingPrice = parseFloat(sellingPrice);
    this.costPrice = parseFloat(costPrice);
    this.profit = parseFloat(profit);
    this.paymentStatus = paymentStatus;
    this.customerName = customerName;
    this.paidAmount = parseFloat(paidAmount);
    this.remainingDebt = parseFloat(remainingDebt);
    this.date = date;
  }

  static fromJSON(json) {
    return new Transaction(json);
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      phoneNumber: this.phoneNumber,
      productName: this.productName,
      sellingPrice: this.sellingPrice,
      costPrice: this.costPrice,
      profit: this.profit,
      paymentStatus: this.paymentStatus,
      customerName: this.customerName,
      paidAmount: this.paidAmount,
      remainingDebt: this.remainingDebt,
      date: this.date,
    };
  }

  get formattedSellingPrice() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.sellingPrice);
  }

  get formattedCostPrice() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.costPrice);
  }

  get formattedProfit() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.profit);
  }

  get formattedPaidAmount() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.paidAmount);
  }

  get formattedRemainingDebt() {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(this.remainingDebt);
  }

  get isPaidOff() {
    return this.paymentStatus === PaymentStatus.LUNAS || this.remainingDebt <= 0;
  }

  calculateProfit() {
    this.profit = this.sellingPrice - this.costPrice;
    return this.profit;
  }

  calculateRemainingDebt() {
    this.remainingDebt = this.sellingPrice - this.paidAmount;
    if (this.remainingDebt <= 0) {
      this.remainingDebt = 0;
      this.paymentStatus = PaymentStatus.LUNAS;
      this.paidAmount = this.sellingPrice;
    }
    return this.remainingDebt;
  }

  get formattedDate() {
    const date = new Date(this.date);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  get formattedTime() {
    const date = new Date(this.date);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
