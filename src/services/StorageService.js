import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../models/Transaction';
import { Customer } from '../models/Customer';

const STORAGE_KEY = '@konter_pulsa_transactions';
const CUSTOMER_STORAGE_KEY = '@konter_pulsa_customers';

export class StorageService {
  static async saveTransaction(transaction) {
    try {
      const transactions = await this.getTransactions();
      const newTransaction = new Transaction(transaction);
      transactions.unshift(newTransaction.toJSON());
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      
      // If transaction is debt and has customer info, save/update customer
      if (newTransaction.paymentStatus === 'hutang' && newTransaction.customerName && newTransaction.phoneNumber) {
        await this.saveCustomerFromTransaction(newTransaction);
      }
      
      return newTransaction;
    } catch (error) {
      console.error('Error saving transaction:', error);
      throw error;
    }
  }

  static async saveCustomerFromTransaction(transaction) {
    try {
      const customers = await this.getCustomers();
      const existingCustomerIndex = customers.findIndex(c => c.phoneNumber === transaction.phoneNumber);
      
      if (existingCustomerIndex !== -1) {
        // Update existing customer
        const customer = customers[existingCustomerIndex];
        if (!customer.transactions.includes(transaction.id)) {
          customer.transactions.push(transaction.id);
        }
        customer.updateLastTransactionDate(transaction.date);
        customers[existingCustomerIndex] = customer;
      } else {
        // Create new customer
        const newCustomer = new Customer({
          name: transaction.customerName,
          phoneNumber: transaction.phoneNumber,
          transactions: [transaction.id],
          createdAt: new Date().toISOString(),
          lastTransactionDate: transaction.date,
        });
        customers.push(newCustomer.toJSON());
      }
      
      await AsyncStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customers));
    } catch (error) {
      console.error('Error saving customer from transaction:', error);
      throw error;
    }
  }

  static async getTransactions() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  }

  static async getCustomers() {
    try {
      const data = await AsyncStorage.getItem(CUSTOMER_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting customers:', error);
      return [];
    }
  }

  static async getCustomerByPhone(phoneNumber) {
    try {
      const customers = await this.getCustomers();
      const customer = customers.find(c => c.phoneNumber === phoneNumber);
      return customer ? Customer.fromJSON(customer) : null;
    } catch (error) {
      console.error('Error getting customer by phone:', error);
      return null;
    }
  }

  static async saveCustomer(customer) {
    try {
      const customers = await this.getCustomers();
      const existingIndex = customers.findIndex(c => c.id === customer.id);
      
      if (existingIndex !== -1) {
        customers[existingIndex] = customer.toJSON();
      } else {
        customers.push(customer.toJSON());
      }
      
      await AsyncStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customers));
      return customer;
    } catch (error) {
      console.error('Error saving customer:', error);
      throw error;
    }
  }

  static async updateCustomer(id, updates) {
    try {
      const customers = await this.getCustomers();
      const index = customers.findIndex(c => c.id === id);
      if (index !== -1) {
        customers[index] = { ...customers[index], ...updates };
        await AsyncStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customers));
        return Customer.fromJSON(customers[index]);
      }
      return null;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  }

  static async getCustomersWithDebt() {
    try {
      const customers = await this.getCustomers();
      const transactions = await this.getTransactions();
      
      return customers
        .map(c => {
          const customer = Customer.fromJSON(c);
          customer.calculateTotalDebt(transactions);
          return customer;
        })
        .filter(c => c.hasDebt)
        .sort((a, b) => b.totalDebt - a.totalDebt);
    } catch (error) {
      console.error('Error getting customers with debt:', error);
      return [];
    }
  }

  static async getTransactionById(id) {
    try {
      const transactions = await this.getTransactions();
      const transaction = transactions.find(t => t.id === id);
      return transaction ? Transaction.fromJSON(transaction) : null;
    } catch (error) {
      console.error('Error getting transaction by id:', error);
      return null;
    }
  }

  static async updateTransaction(id, updates) {
    try {
      const transactions = await this.getTransactions();
      const index = transactions.findIndex(t => t.id === id);
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updates };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
        return Transaction.fromJSON(transactions[index]);
      }
      return null;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  static async deleteTransaction(id) {
    try {
      const transactions = await this.getTransactions();
      const filtered = transactions.filter(t => t.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  static async getTransactionsByType(type) {
    try {
      const transactions = await this.getTransactions();
      return transactions.filter(t => t.type === type);
    } catch (error) {
      console.error('Error getting transactions by type:', error);
      return [];
    }
  }

  static async getTransactionsByDateRange(startDate, endDate) {
    try {
      const transactions = await this.getTransactions();
      return transactions.filter(t => {
        const date = new Date(t.date);
        return date >= new Date(startDate) && date <= new Date(endDate);
      });
    } catch (error) {
      console.error('Error getting transactions by date range:', error);
      return [];
    }
  }

  static async getTransactionsByPhoneNumber(phoneNumber) {
    try {
      const transactions = await this.getTransactions();
      return transactions.filter(t => t.phoneNumber === phoneNumber);
    } catch (error) {
      console.error('Error getting transactions by phone number:', error);
      return [];
    }
  }

  static async getTotalAmount(type = null, startDate = null, endDate = null) {
    try {
      let transactions = await this.getTransactions();

      if (type) {
        transactions = transactions.filter(t => t.type === type);
      }

      if (startDate && endDate) {
        transactions = transactions.filter(t => {
          const date = new Date(t.date);
          return date >= new Date(startDate) && date <= new Date(endDate);
        });
      }

      return transactions.reduce((total, t) => total + parseFloat(t.sellingPrice), 0);
    } catch (error) {
      console.error('Error getting total amount:', error);
      return 0;
    }
  }

  static async clearAllTransactions() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing transactions:', error);
      throw error;
    }
  }

  static async exportToCSV() {
    try {
      const transactions = await this.getTransactions();
      if (transactions.length === 0) return '';

      const headers = ['ID', 'Tipe', 'No. HP', 'Nama Produk', 'Harga Jual', 'Harga Modal', 'Keuntungan', 'Status', 'Nama Pelanggan', 'Tanggal'];
      const rows = transactions.map(t => [
        t.id,
        t.type,
        t.phoneNumber,
        t.productName,
        t.sellingPrice,
        t.costPrice,
        t.profit,
        t.paymentStatus,
        t.customerName,
        t.date,
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
      ].join('\n');

      return csv;
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      throw error;
    }
  }
}
