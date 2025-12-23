import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../theme/colors';
import { TransactionType, TransactionLabels } from '../models/Transaction';
import { StorageService } from '../services/StorageService';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';

const HistoryScreen = ({ navigation }) => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const filters = [
    { id: 'all', label: 'Semua', icon: 'apps' },
    { id: TransactionType.PULSA, label: 'Pulsa', icon: 'cellphone' },
    { id: TransactionType.DATA, label: 'Data', icon: 'wifi' },
    { id: TransactionType.TOKEN, label: 'Token', icon: 'lightning-bolt' },
    { id: TransactionType.EWALLET, label: 'E-Wallet', icon: 'wallet' },
    { id: TransactionType.OTHER, label: 'Lainnya', icon: 'cash-multiple' },
  ];

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await StorageService.getTransactions();
      setTransactions(data);
      filterTransactions(data, searchQuery, selectedFilter);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedFilter]);

  const filterTransactions = (data, query, filter) => {
    let filtered = [...data];

    // Apply type filter
    if (filter !== 'all') {
      filtered = filtered.filter(t => t.type === filter);
    }

    // Apply search query
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        t =>
          t.phoneNumber?.toLowerCase().includes(lowerQuery) ||
          t.notes?.toLowerCase().includes(lowerQuery) ||
          t.amount.toString().includes(lowerQuery)
      );
    }

    setFilteredTransactions(filtered);
  };

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  const handleSearch = (query) => {
    setSearchQuery(query);
    filterTransactions(transactions, query, selectedFilter);
  };

  const handleFilterChange = (filterId) => {
    setSelectedFilter(filterId);
    filterTransactions(transactions, searchQuery, filterId);
  };

  const handleDeleteTransaction = async (id) => {
    Alert.alert(
      'Hapus Transaksi',
      'Apakah Anda yakin ingin menghapus transaksi ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.deleteTransaction(id);
              loadTransactions();
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus transaksi');
            }
          },
        },
      ]
    );
  };

  const renderTransactionItem = ({ item }) => (
    <TouchableOpacity
      style={styles.transactionCard}
      activeOpacity={0.7}
    >
      <View style={[styles.transactionIcon, { backgroundColor: Colors[item.type] + '20' }]}>
        <Icon
          name={item.type === TransactionType.PULSA ? 'cellphone' :
                item.type === TransactionType.DATA ? 'wifi' :
                item.type === TransactionType.TOKEN ? 'lightning-bolt' :
                item.type === TransactionType.EWALLET ? 'wallet' : 'cash-multiple'}
          size={28}
          color={Colors[item.type]}
        />
      </View>

      <View style={styles.transactionInfo}>
        <View style={styles.transactionHeader}>
          <Text style={styles.transactionType}>{TransactionLabels[item.type]}</Text>
          <TouchableOpacity
            onPress={() => handleDeleteTransaction(item.id)}
            style={styles.deleteButton}
          >
            <Icon name="delete-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        </View>

        {item.phoneNumber && (
          <Text style={styles.phoneNumber}>{item.phoneNumber}</Text>
        )}

        {item.notes && (
          <Text style={styles.notes} numberOfLines={1}>{item.notes}</Text>
        )}

        <Text style={styles.dateTime}>{formatDate(item.date)} • {formatTime(item.date)}</Text>
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderFilterItem = (filter) => (
    <TouchableOpacity
      key={filter.id}
      style={[
        styles.filterChip,
        selectedFilter === filter.id && styles.filterChipActive,
        selectedFilter === filter.id && { backgroundColor: Colors[filter.id] || Colors.primary },
      ]}
      onPress={() => handleFilterChange(filter.id)}
      activeOpacity={0.7}
    >
      <Icon
        name={filter.icon}
        size={16}
        color={selectedFilter === filter.id ? '#fff' : Colors.light.textSecondary}
      />
      <Text
        style={[
          styles.filterChipText,
          selectedFilter === filter.id && styles.filterChipTextActive,
        ]}
      >
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  const ListEmptyComponent = () => (
    <View style={styles.emptyState}>
      <Icon name="file-search-outline" size={80} color={Colors.light.textSecondary} />
      <Text style={styles.emptyTitle}>Tidak ada transaksi</Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'all' && !searchQuery
          ? 'Belum ada transaksi yang tersimpan'
          : 'Tidak ada hasil yang ditemukan'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="magnify" size={24} color={Colors.light.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari transaksi..."
            placeholderTextColor={Colors.light.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Icon name="close-circle" size={20} color={Colors.light.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          renderItem={({ item }) => renderFilterItem(item)}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.filterContent}
        />
      </View>

      {/* Transactions List */}
      <View style={styles.listContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Memuat...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredTransactions}
            renderItem={renderTransactionItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={ListEmptyComponent}
          />
        )}
      </View>

      {/* Summary Bar */}
      {filteredTransactions.length > 0 && (
        <View style={styles.summaryBar}>
          <View style={styles.summaryContent}>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Total: {filteredTransactions.length} transaksi</Text>
              <Text style={styles.summaryAmount}>
                {formatCurrency(
                  filteredTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0)
                )}
              </Text>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: Colors.light.text,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  transactionCard: {
    flexDirection: 'row',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  deleteButton: {
    padding: 4,
  },
  phoneNumber: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 2,
  },
  notes: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginBottom: 4,
    fontStyle: 'italic',
  },
  dateTime: {
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  amountContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.success,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  summaryBar: {
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  summaryContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
});

export default HistoryScreen;
