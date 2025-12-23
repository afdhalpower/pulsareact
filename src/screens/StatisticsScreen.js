import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';

import { Colors } from '../theme/colors';
import { TransactionType, TransactionLabels } from '../models/Transaction';
import { StorageService } from '../services/StorageService';
import { formatCurrency, formatDate } from '../utils/formatters';

const { width } = Dimensions.get('window');
const chartWidth = width - 40;

const StatisticsScreen = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);

  const loadStatistics = useCallback(async () => {
    try {
      setLoading(true);
      const data = await StorageService.getTransactions();
      setTransactions(data);

      // Calculate totals
      const total = await StorageService.getTotalAmount();
      setTotalRevenue(total);

      // Calculate monthly revenue
      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      monthEnd.setHours(23, 59, 59, 999);
      
      const monthly = await StorageService.getTotalAmount(
        null,
        monthStart.toISOString(),
        monthEnd.toISOString()
      );
      setMonthlyRevenue(monthly);

      // Calculate today's revenue
      const todayStart = new Date(today);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);
      
      const daily = await StorageService.getTotalAmount(
        null,
        todayStart.toISOString(),
        todayEnd.toISOString()
      );
      setTodayRevenue(daily);

      setTotalTransactions(data.length);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [loadStatistics])
  );

  // Prepare data for pie chart
  const pieChartData = useMemo(() => {
    const typeTotals = {
      [TransactionType.PULSA]: 0,
      [TransactionType.DATA]: 0,
      [TransactionType.TOKEN]: 0,
      [TransactionType.EWALLET]: 0,
      [TransactionType.OTHER]: 0,
    };

    transactions.forEach(t => {
      if (typeTotals[t.type] !== undefined) {
        typeTotals[t.type] += parseFloat(t.amount);
      }
    });

    return [
      {
        name: 'Pulsa',
        population: typeTotals[TransactionType.PULSA],
        color: Colors.pulsa,
        legendFontColor: Colors.light.text,
        legendFontSize: 12,
      },
      {
        name: 'Data',
        population: typeTotals[TransactionType.DATA],
        color: Colors.data,
        legendFontColor: Colors.light.text,
        legendFontSize: 12,
      },
      {
        name: 'Token',
        population: typeTotals[TransactionType.TOKEN],
        color: Colors.token,
        legendFontColor: Colors.light.text,
        legendFontSize: 12,
      },
      {
        name: 'E-Wallet',
        population: typeTotals[TransactionType.EWALLET],
        color: Colors.ewallet,
        legendFontColor: Colors.light.text,
        legendFontSize: 12,
      },
      {
        name: 'Lainnya',
        population: typeTotals[TransactionType.OTHER],
        color: Colors.other,
        legendFontColor: Colors.light.text,
        legendFontSize: 12,
      },
    ].filter(item => item.population > 0);
  }, [transactions]);

  // Prepare data for bar chart (last 7 days)
  const barChartData = useMemo(() => {
    const days = [];
    const amounts = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      
      const dayTotal = transactions
        .filter(t => {
          const tDate = new Date(t.date);
          return tDate >= date && tDate <= dayEnd;
        })
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      days.push(date.toLocaleDateString('id-ID', { weekday: 'short' }));
      amounts.push(dayTotal);
    }

    return {
      labels: days,
      datasets: [
        {
          data: amounts,
        },
      ],
    };
  }, [transactions]);

  const StatCard = ({ title, amount, icon, color, subtitle }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
        <Icon name={icon} size={28} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statTitle}>{title}</Text>
        <Text style={[styles.statAmount, { color }]}>{formatCurrency(amount)}</Text>
        {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Memuat statistik...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Statistik</Text>
          <Text style={styles.headerSubtitle}>Ringkasan performa konter Anda</Text>
        </View>

        {/* Revenue Stats */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Total Pendapatan"
            amount={totalRevenue}
            icon="cash-multiple"
            color={Colors.primary}
            subtitle={`${totalTransactions} transaksi`}
          />
          <StatCard
            title="Pendapatan Bulan Ini"
            amount={monthlyRevenue}
            icon="calendar-month"
            color={Colors.success}
          />
          <StatCard
            title="Pendapatan Hari Ini"
            amount={todayRevenue}
            icon="calendar-today"
            color={Colors.accent}
          />
        </View>

        {/* Transaction Type Distribution */}
        {pieChartData.length > 0 && (
          <View style={styles.chartSection}>
            <Text style={styles.chartTitle}>Distribusi Tipe Transaksi</Text>
            <View style={styles.pieChartContainer}>
              <PieChart
                data={pieChartData}
                width={chartWidth}
                height={220}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                center={[chartWidth / 2.5, 0]}
                absolute
              />
            </View>
            <View style={styles.legendContainer}>
              {pieChartData.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>
                    {item.name}: {formatCurrency(item.population)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Weekly Revenue Chart */}
        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>Pendapatan 7 Hari Terakhir</Text>
          <View style={styles.barChartContainer}>
            <BarChart
              data={barChartData}
              width={chartWidth}
              height={220}
              chartConfig={barChartConfig}
              showValuesOnTopOfBars
              withHorizontalLabels={false}
              withInnerLines={false}
              flatColor={true}
            />
          </View>
        </View>

        {/* Transaction Count by Type */}
        <View style={styles.countSection}>
          <Text style={styles.chartTitle}>Jumlah Transaksi per Tipe</Text>
          {Object.entries(TransactionType).map(([key, type]) => {
            const count = transactions.filter(t => t.type === type).length;
            if (count === 0) return null;
            
            return (
              <View key={type} style={styles.countItem}>
                <View style={[styles.countIcon, { backgroundColor: Colors[type] + '20' }]}>
                  <Icon
                    name={type === TransactionType.PULSA ? 'cellphone' :
                          type === TransactionType.DATA ? 'wifi' :
                          type === TransactionType.TOKEN ? 'lightning-bolt' :
                          type === TransactionType.EWALLET ? 'wallet' : 'cash-multiple'}
                    size={24}
                    color={Colors[type]}
                  />
                </View>
                <View style={styles.countContent}>
                  <Text style={styles.countLabel}>{TransactionLabels[type]}</Text>
                  <Text style={[styles.countValue, { color: Colors[type] }]}>{count} transaksi</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const chartConfig = {
  backgroundColor: 'transparent',
  backgroundGradientFrom: 'transparent',
  backgroundGradientTo: 'transparent',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: Colors.primary,
  },
};

const barChartConfig = {
  backgroundColor: 'transparent',
  backgroundGradientFrom: 'transparent',
  backgroundGradientTo: 'transparent',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(44, 62, 80, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForLabels: {
    fontSize: 10,
  },
  formatYLabel: (value) => formatCurrency(value).replace('Rp', ''),
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: Colors.light.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.light.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  statsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  statAmount: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  statSubtitle: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  chartSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: 16,
  },
  pieChartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  legendContainer: {
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: Colors.light.text,
    flex: 1,
  },
  barChartContainer: {
    alignItems: 'center',
  },
  countSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  countItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
  countIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  countContent: {
    flex: 1,
  },
  countLabel: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  countValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default StatisticsScreen;
