import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, Alert } from 'react-native';
import { Scale, Ruler, Plus, TrendingUp, Calendar } from 'lucide-react-native';

import { useFasting } from '@/hooks/fasting-store';
import { useTheme } from '@/hooks/theme-context';
import { usePremium } from '@/hooks/use-premium';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { WeightChart } from '@/components/WeightChart';
import { PremiumGate } from '@/components/PremiumGate';

export default function ProgressScreen() {
  const { colors } = useTheme();
  const {
    settings,
    weightHistory,
    measurementHistory,
    addWeightEntry,
    addBodyMeasurement,
  } = useFasting();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate } = usePremium();

  const [showWeightForm, setShowWeightForm] = useState<boolean>(false);
  const [showMeasurementForm, setShowMeasurementForm] = useState<boolean>(false);
  const [weightInput, setWeightInput] = useState<string>('');
  const [weightNotes, setWeightNotes] = useState<string>('');
  const [measurements, setMeasurements] = useState({
    waist: '',
    chest: '',
    hips: '',
    arms: '',
    thighs: '',
    bodyFat: '',
    notes: '',
  });

  const handleAddWeight = () => {
    const weight = parseFloat(weightInput);
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight value.');
      return;
    }

    addWeightEntry(weight, weightNotes || undefined);
    setWeightInput('');
    setWeightNotes('');
    setShowWeightForm(false);
    Alert.alert('Success', 'Weight entry added successfully!');
  };

  const handleAddMeasurement = () => {
    const measurementData: any = {};
    
    if (measurements.waist) measurementData.waist = parseFloat(measurements.waist);
    if (measurements.chest) measurementData.chest = parseFloat(measurements.chest);
    if (measurements.hips) measurementData.hips = parseFloat(measurements.hips);
    if (measurements.arms) measurementData.arms = parseFloat(measurements.arms);
    if (measurements.thighs) measurementData.thighs = parseFloat(measurements.thighs);
    if (measurements.bodyFat) measurementData.bodyFat = parseFloat(measurements.bodyFat);
    if (measurements.notes) measurementData.notes = measurements.notes;

    if (Object.keys(measurementData).length === 0 || (Object.keys(measurementData).length === 1 && measurementData.notes)) {
      Alert.alert('No Measurements', 'Please enter at least one measurement.');
      return;
    }

    addBodyMeasurement(measurementData);
    setMeasurements({
      waist: '',
      chest: '',
      hips: '',
      arms: '',
      thighs: '',
      bodyFat: '',
      notes: '',
    });
    setShowMeasurementForm(false);
    Alert.alert('Success', 'Body measurements added successfully!');
  };

  const getWeightTrend = () => {
    if (weightHistory.length < 2) return null;
    
    const latest = weightHistory[0].weight;
    const previous = weightHistory[1].weight;
    const diff = latest - previous;
    
    return {
      direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
      amount: Math.abs(diff),
    };
  };

  const weightTrend = getWeightTrend();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Progress Tracking</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Monitor your weight and body measurements over time
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <Scale size={24} color={colors.primary} />
            <Text style={[styles.statTitle, { color: colors.text }]}>Current Weight</Text>
          </View>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {weightHistory.length > 0 
              ? `${weightHistory[0].weight} ${settings.weightUnit}`
              : 'No data'
            }
          </Text>
          {weightTrend && (
            <View style={styles.trendContainer}>
              <TrendingUp 
                size={16} 
                color={weightTrend.direction === 'down' ? colors.success : colors.warning}
                style={{
                  transform: [{ 
                    rotate: weightTrend.direction === 'down' ? '180deg' : '0deg' 
                  }]
                }}
              />
              <Text style={[
                styles.trendText,
                { color: weightTrend.direction === 'down' ? colors.success : colors.warning }
              ]}>
                {weightTrend.direction === 'stable' ? 'No change' : 
                 `${weightTrend.direction === 'down' ? '-' : '+'}${weightTrend.amount.toFixed(1)} ${settings.weightUnit}`
                }
              </Text>
            </View>
          )}
        </Card>

        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ruler size={24} color={colors.secondary} />
            <Text style={[styles.statTitle, { color: colors.text }]}>Measurements</Text>
          </View>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {measurementHistory.length > 0 
              ? `${measurementHistory.length} entries`
              : 'No data'
            }
          </Text>
          {measurementHistory.length > 0 && (
            <Text style={[styles.statSubtext, { color: colors.textSecondary }]}>
              Last: {new Date(measurementHistory[0].timestamp).toLocaleDateString()}
            </Text>
          )}
        </Card>
      </View>

      <WeightChart weightHistory={weightHistory} weightUnit={settings.weightUnit} />

      <View style={styles.actionsContainer}>
        <Button
          title="Add Weight"
          onPress={() => setShowWeightForm(true)}
          style={styles.actionButton}
          icon={<Plus size={20} color={colors.white} />}
        />
        <Button
          title="Add Measurements"
          onPress={() => {
            if (requirePremium('Body Measurements', 'WEIGHT_TRACKING', 'Track detailed body measurements and see trends over time')) {
              setShowMeasurementForm(true);
            }
          }}
          style={styles.actionButton}
          variant="secondary"
          icon={<Ruler size={20} color={colors.white} />}
        />
      </View>

      {showWeightForm && (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Add Weight Entry</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Weight ({settings.weightUnit})</Text>
            <TextInput
              style={styles.textInput}
              value={weightInput}
              onChangeText={setWeightInput}
              placeholder={`Enter weight in ${settings.weightUnit}`}
              keyboardType="numeric"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Notes (optional)</Text>
            <TextInput
              style={[styles.textInput, styles.notesInput]}
              value={weightNotes}
              onChangeText={setWeightNotes}
              placeholder="Add any notes about this measurement"
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.textSecondary}
            />
          </View>
          <View style={styles.formActions}>
            <Button
              title="Cancel"
              onPress={() => {
                setShowWeightForm(false);
                setWeightInput('');
                setWeightNotes('');
              }}
              variant="outline"
              style={styles.formButton}
            />
            <Button
              title="Add Weight"
              onPress={handleAddWeight}
              style={styles.formButton}
            />
          </View>
        </Card>
      )}

      {showMeasurementForm && (
        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Add Body Measurements</Text>
          <View style={styles.measurementGrid}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Waist (cm)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.waist}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, waist: value }))}
                placeholder="Waist measurement"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Chest (cm)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.chest}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, chest: value }))}
                placeholder="Chest measurement"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Hips (cm)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.hips}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, hips: value }))}
                placeholder="Hips measurement"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Arms (cm)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.arms}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, arms: value }))}
                placeholder="Arms measurement"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Thighs (cm)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.thighs}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, thighs: value }))}
                placeholder="Thighs measurement"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Body Fat (%)</Text>
              <TextInput
                style={styles.textInput}
                value={measurements.bodyFat}
                onChangeText={(value) => setMeasurements(prev => ({ ...prev, bodyFat: value }))}
                placeholder="Body fat percentage"
                keyboardType="numeric"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Notes (optional)</Text>
            <TextInput
              style={[styles.textInput, styles.notesInput]}
              value={measurements.notes}
              onChangeText={(value) => setMeasurements(prev => ({ ...prev, notes: value }))}
              placeholder="Add any notes about these measurements"
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.textSecondary}
            />
          </View>
          <View style={styles.formActions}>
            <Button
              title="Cancel"
              onPress={() => {
                setShowMeasurementForm(false);
                setMeasurements({
                  waist: '',
                  chest: '',
                  hips: '',
                  arms: '',
                  thighs: '',
                  bodyFat: '',
                  notes: '',
                });
              }}
              variant="outline"
              style={styles.formButton}
            />
            <Button
              title="Add Measurements"
              onPress={handleAddMeasurement}
              style={styles.formButton}
            />
          </View>
        </Card>
      )}

      {weightHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weight History</Text>
          {weightHistory.slice(0, 10).map((entry) => (
            <Card key={entry.id} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyWeight}>
                    {entry.weight} {settings.weightUnit}
                  </Text>
                  <Text style={styles.historyDate}>
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </Text>
                </View>
                <Calendar size={20} color={colors.textSecondary} />
              </View>
              {entry.notes && (
                <Text style={styles.historyNotes}>{entry.notes}</Text>
              )}
            </Card>
          ))}
        </View>
      )}

      {measurementHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Measurement History</Text>
          {measurementHistory.slice(0, 5).map((entry) => (
            <Card key={entry.id} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyDate}>
                  {new Date(entry.timestamp).toLocaleDateString()}
                </Text>
                <Calendar size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.measurementDetails}>
                {entry.waist && <Text style={styles.measurementItem}>Waist: {entry.waist} cm</Text>}
                {entry.chest && <Text style={styles.measurementItem}>Chest: {entry.chest} cm</Text>}
                {entry.hips && <Text style={styles.measurementItem}>Hips: {entry.hips} cm</Text>}
                {entry.arms && <Text style={styles.measurementItem}>Arms: {entry.arms} cm</Text>}
                {entry.thighs && <Text style={styles.measurementItem}>Thighs: {entry.thighs} cm</Text>}
                {entry.bodyFat && <Text style={styles.measurementItem}>Body Fat: {entry.bodyFat}%</Text>}
              </View>
              {entry.notes && (
                <Text style={styles.historyNotes}>{entry.notes}</Text>
              )}
            </Card>
          ))}
        </View>
      )}

      <PremiumGate
        visible={gateVisible}
        onClose={closeGate}
        feature={gateFeature}
        featureKey={gateFeatureKey}
        description={gateDescription}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 12,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  formCard: {
    margin: 20,
    marginTop: 0,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  formButton: {
    flex: 1,
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  historyCard: {
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyInfo: {
    flex: 1,
  },
  historyWeight: {
    fontSize: 18,
    fontWeight: '600',
  },
  historyDate: {
    fontSize: 14,
    marginTop: 2,
  },
  historyNotes: {
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 8,
  },
  measurementDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  measurementItem: {
    fontSize: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
});