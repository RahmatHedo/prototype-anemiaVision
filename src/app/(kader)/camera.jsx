import { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Modal, ScrollView, Alert, Dimensions, Platform, StatusBar, FlatList } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera as CameraIcon, ShieldAlert, X, Info, ChevronDown, UserRound } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { formatTanggalInput } from '../../utils/format';
import { getSesi, getSiswa, saveSkrining } from '../../utils/storage';
import { verifyImageQuality, runPhase1CNN, runPhase2MLP, NO_ANEMIA_RECOMMENDATION } from '../../utils/classifier';
import SegmentedControl from '../../components/molecules/SegmentedControl';
import SymptomChip from '../../components/molecules/SymptomChip';
import ScanResultView from '../../components/organisms/ScanResultView';
import LoadingView from '../../components/atoms/LoadingView';
import Button from '../../components/atoms/Button';

const { width, height } = Dimensions.get('window');
const SYMPTOMS = [
  { id: 'lelah', label: 'Mudah Lelah' },
  { id: 'pusing', label: 'Pusing / Sakit Kepala' },
  { id: 'mata_berkunang', label: 'Mata Berkunang-kunang' },
  { id: 'pucat', label: 'Wajah / Kulit Pucat' },
  { id: 'sesak_napas', label: 'Sesak Napas' },
];

export default function KaderCameraScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [step, setStep] = useState('camera');
  const [flash, setFlash] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [photoUri, setPhotoUri] = useState(null);
  const [cnnResult, setCnnResult] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const [qualityError, setQualityError] = useState(null);

  const [siswaList, setSiswaList] = useState([]);
  const [sesiAktif, setSesiAktif] = useState(null);
  const [selectedSiswi, setSelectedSiswi] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [age, setAge] = useState('');
  const [menstrualRegularity, setMenstrualRegularity] = useState('Teratur');
  const [menstrualDuration, setMenstrualDuration] = useState('');
  const [padsPerDay, setPadsPerDay] = useState('');
  const [menstrualVolume, setMenstrualVolume] = useState('Normal');
  const [ttdCompliance, setTtdCompliance] = useState('Rutin');
  const [foodFrequency, setFoodFrequency] = useState('Cukup');
  const [symptoms, setSymptoms] = useState([]);
  const [kadarHb, setKadarHb] = useState('');

  const loadContext = useCallback(async () => {
    try {
      const [siswa, sesi] = await Promise.all([getSiswa(), getSesi()]);
      setSiswaList(Array.isArray(siswa) ? siswa : []);
      const aktif = (Array.isArray(sesi) ? sesi : []).find((s) => s.status === 'aktif') || null;
      setSesiAktif(aktif);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadContext(); }, [loadContext]));

  // manage camera active
  useFocusEffect(useCallback(() => {
    let timer;
    if (isFocused && step === 'camera') {
      setIsCameraActive(true);
      setFlash(true);
    } else {
      setFlash(false);
      timer = setTimeout(() => setIsCameraActive(false), 300);
    }
    return () => { if (timer) clearTimeout(timer); };
  }, [isFocused, step]));

  const resetScreen = () => {
    setStep('camera');
    setPhotoUri(null);
    setCnnResult(null);
    setFinalResult(null);
    setAge('');
    setMenstrualRegularity('Teratur');
    setMenstrualDuration('');
    setPadsPerDay('');
    setMenstrualVolume('Normal');
    setTtdCompliance('Rutin');
    setFoodFrequency('Cukup');
    setSymptoms([]);
    setKadarHb('');
    setQualityError(null);
  };

  const buildAnswers = () => ({
    age: parseInt(age, 10),
    menstrualRegularity,
    menstrualDuration: parseInt(menstrualDuration, 10),
    padsPerDay: parseInt(padsPerDay, 10),
    menstrualVolume,
    ttdCompliance,
    foodFrequency,
    symptoms,
  });

  const mapKategori = (result) => {
    const map = { 'No Anemia': 'normal', Normal: 'normal', Ringan: 'ringan', Sedang: 'sedang', Berat: 'berat' };
    return map[result] || 'normal';
  };

  const handleCapture = async () => {
    if (!selectedSiswi) {
      Alert.alert('Siswi Belum Dipilih', 'Pilih siswi terlebih dahulu sebelum mengambil foto.');
      return;
    }
    if (!sesiAktif) {
      Alert.alert('Sesi Aktif Tidak Ada', 'Tidak ada sesi aktif. Skrining tidak dapat disimpan.');
      return;
    }
    if (!cameraRef.current) return;
    try {
      setStep('quality_check');
      setLoadingText('Memverifikasi kualitas foto...');
      let uri = 'mock://eye-conjunctiva-sample.jpg';
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        if (photo?.uri) uri = photo.uri;
      } catch (e) {
        console.warn('Capture fallback:', e.message);
      }
      setPhotoUri(uri);

      const quality = await verifyImageQuality(uri);
      if (!quality.success) {
        setQualityError(quality.reason);
        setStep('camera');
        return;
      }

      setStep('phase1');
      setLoadingText('Menganalisis foto konjungtiva...');
      const cnnRes = await runPhase1CNN(uri);
      setCnnResult(cnnRes);

      if (!cnnRes.isAnemic) {
        setFinalResult({
          result: NO_ANEMIA_RECOMMENDATION.result,
          color: NO_ANEMIA_RECOMMENDATION.color,
          confidence: NO_ANEMIA_RECOMMENDATION.confidence,
          recommendation: NO_ANEMIA_RECOMMENDATION.recommendation,
          riskScore: 0,
        });
        setStep('result');
      } else {
        setStep('form');
      }
    } catch (error) {
      Alert.alert('Error Kamera', 'Gagal mengambil gambar: ' + error.message);
      setStep('camera');
    }
  };

  const submitClinicalForm = async () => {
    if (!age.trim() || !menstrualDuration.trim() || !padsPerDay.trim()) {
      Alert.alert('Belum Lengkap', 'Lengkapi usia siswi, durasi menstruasi, dan frekuensi pembalut.');
      return;
    }
    setStep('phase2');
    setLoadingText('Menghitung tingkat keparahan...');
    const mlpRes = await runPhase2MLP(buildAnswers());
    setFinalResult(mlpRes);
    setStep('result');
  };

  const saveAndExit = async () => {
    if (!selectedSiswi || !sesiAktif) {
      Alert.alert('Data Tidak Lengkap', 'Pilih siswi dan pastikan ada sesi aktif.');
      return;
    }
    try {
      await saveSkrining({
        siswiId: selectedSiswi.id,
        jenis: 'kader',
        sesiId: sesiAktif.id,
        fotoUrl: photoUri,
        kadarHb: kadarHb.trim() ? parseFloat(kadarHb.replace(',', '.')) : undefined,
        confidence: finalResult?.confidence ?? null,
        kategori: mapKategori(finalResult?.result),
        catatan: null,
        answers: buildAnswers(),
        tanggalSkrining: formatTanggalInput(new Date()),
      });
      router.replace('/(kader)/riwayat');
    } catch (e) {
      Alert.alert('Error', 'Gagal menyimpan skrining.');
    }
  };

  if (!permission) return <LoadingView text="Memuat izin kamera..." />;
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <ShieldAlert size={54} color={COLORS.severe} style={{ marginBottom: 16 }} />
        <Text style={styles.permissionTitle}>Akses Kamera Diperlukan</Text>
        <Text style={styles.permissionDesc}>Izinkan kamera untuk mengambil foto konjungtiva mata siswi.</Text>
        <Button title="Izinkan Kamera" onPress={requestPermission} fullWidth style={{ marginBottom: 12 }} />
        <Button title="Kembali" onPress={() => router.back()} variant="ghost" fullWidth />
      </View>
    );
  }

  const isCameraHidden = !isFocused || step !== 'camera';

  return (
    <View style={styles.container}>
      {isCameraActive && (
        <View style={[styles.cameraContainer, isCameraHidden && styles.hiddenCameraContainer]}>
          <CameraView style={styles.cameraPreview} ref={cameraRef} facing="back" flash={flash ? 'on' : 'off'} enableTorch={flash} />
          {!isCameraHidden && (
            <>
              <View style={styles.overlayGuideContainer}>
                <View style={styles.overlayGuideBox}>
                  <View style={styles.bracketTL} /><View style={styles.bracketTR} />
                  <View style={styles.bracketBL} /><View style={styles.bracketBR} />
                  <Text style={styles.guideText}>Posisikan Kelopak Mata Di Sini</Text>
                </View>
              </View>

              <View style={styles.cameraHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.cameraHeaderBtn}><X size={20} color={COLORS.white} /></TouchableOpacity>
                <Text style={styles.cameraTitle}>Skrining Kader</Text>
                <TouchableOpacity onPress={() => setFlash(!flash)} style={styles.cameraHeaderBtn}>
                  <Text style={[styles.flashText, { color: flash ? COLORS.warning : COLORS.white }]}>{flash ? 'FLASH' : 'OFF'}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.selectionPanel}>
                <Text style={styles.fieldLabel}>Siswi</Text>
                <TouchableOpacity style={styles.selectBtn} onPress={() => setPickerOpen(true)}>
                  <UserRound size={16} color={COLORS.primary} />
                  <Text style={styles.selectText} numberOfLines={1}>{selectedSiswi ? selectedSiswi.nama : 'Pilih siswi'}</Text>
                  <ChevronDown size={16} color={COLORS.textLight} />
                </TouchableOpacity>
                <Text style={styles.fieldLabel}>Sesi Aktif</Text>
                <View style={styles.sesiInfo}>
                  <Text style={styles.sesiInfoText}>
                    {sesiAktif ? `Sesi ${sesiAktif.nomorSesi} - ${sesiAktif.tahunAjaran}` : 'Tidak ada sesi aktif'}
                  </Text>
                </View>
              </View>

              <View style={styles.instructionBanner}>
                <Info size={14} color={COLORS.primaryBorder} style={{ marginRight: 6 }} />
                <Text style={styles.instructionText}>Tarik kelopak mata bawah untuk mengekspos bagian dalam yang merah/pucat.</Text>
              </View>

              <View style={styles.cameraControls}>
                <TouchableOpacity style={styles.shutterInner} onPress={handleCapture}>
                  <CameraIcon size={26} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      )}

      {(step === 'quality_check' || step === 'phase1' || step === 'phase2') && (
        <LoadingView text={loadingText} subtext="Mohon tunggu sebentar, data diproses secara lokal." />
      )}

      {step === 'form' && (
        <View style={styles.formContainer}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>Hasil Deteksi Awal</Text>
            <View style={styles.formBadge}><Text style={styles.formBadgeText}>Terindikasi Anemia</Text></View>
          </View>
          <ScrollView contentContainerStyle={styles.formScroll}>
            <Text style={styles.intro}>Foto konjungtiva terindikasi anemia. Isi kuesioner berikut untuk triase tingkat keparahan:</Text>
            <Text style={styles.label}>1. Usia Siswi (Tahun)</Text>
            <TextInput style={styles.input} placeholder="Masukkan usia (contoh: 16)" placeholderTextColor={COLORS.textMuted} keyboardType="numeric" value={age} onChangeText={setAge} />

            <Text style={styles.label}>2. Keteraturan Siklus Menstruasi</Text>
            <SegmentedControl options={['Teratur', 'Tidak Teratur']} value={menstrualRegularity} onChange={setMenstrualRegularity} containerStyle={styles.segmented} backgroundColor="#E2E8F0" />

            <Text style={styles.label}>3. Durasi Menstruasi (Hari)</Text>
            <TextInput style={styles.input} placeholder="Masukkan durasi (contoh: 7)" placeholderTextColor={COLORS.textMuted} keyboardType="numeric" value={menstrualDuration} onChangeText={setMenstrualDuration} />

            <Text style={styles.label}>4. Volume Menstruasi</Text>
            <Text style={styles.subLabel}>Frekuensi Ganti Pembalut per Hari:</Text>
            <TextInput style={styles.input} placeholder="Masukkan jumlah ganti pembalut (contoh: 3)" placeholderTextColor={COLORS.textMuted} keyboardType="numeric" value={padsPerDay} onChangeText={setPadsPerDay} />
            <Text style={styles.subLabel}>Persepsi Subjektif Volume:</Text>
            <SegmentedControl options={['Sedikit', 'Normal', 'Banyak']} value={menstrualVolume} onChange={setMenstrualVolume} containerStyle={styles.segmented} backgroundColor="#E2E8F0" />

            <Text style={styles.label}>5. Kepatuhan Konsumsi Tablet Tambah Darah (TTD)</Text>
            <SegmentedControl options={['Rutin', 'Kadang-kadang', 'Tidak Pernah']} value={ttdCompliance} onChange={setTtdCompliance} containerStyle={styles.segmented} backgroundColor="#E2E8F0" />

            <Text style={styles.label}>6. Konsumsi Makanan Kaya Zat Besi</Text>
            <SegmentedControl options={['Sering', 'Cukup', 'Jarang/Tidak Pernah']} value={foodFrequency} onChange={setFoodFrequency} containerStyle={styles.segmented} backgroundColor="#E2E8F0" />

            <Text style={styles.label}>7. Gejala Subjektif (Bisa pilih lebih dari satu)</Text>
            <View style={styles.symptoms}>
              {SYMPTOMS.map((s) => (
                <SymptomChip key={s.id} label={s.label} selected={symptoms.includes(s.id)} onPress={() => setSymptoms((prev) => prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id])} />
              ))}
            </View>

            <Text style={styles.label}>8. Kadar Hb (g/dL, Opsional)</Text>
            <TextInput style={styles.input} placeholder="Contoh: 12.5" placeholderTextColor={COLORS.textMuted} keyboardType="decimal-pad" value={kadarHb} onChangeText={setKadarHb} />
            <Button title="Kirim & Analisis Keparahan" onPress={submitClinicalForm} fullWidth style={{ marginTop: 28 }} />
          </ScrollView>
        </View>
      )}

      {step === 'result' && finalResult && (
        <ScanResultView
          finalResult={finalResult}
          cnnResult={cnnResult}
          age={age}
          ageLabel="Usia Siswi"
          saveLabel="Simpan Skrining"
          onSave={saveAndExit}
          onRetry={resetScreen}
        />
      )}

      <Modal transparent visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.pickerSheet}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Pilih Siswi</Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
            </View>
            <FlatList
              data={siswaList}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickerItem} onPress={() => { setSelectedSiswi(item); setPickerOpen(false); }}>
                  <Text style={styles.pickerItemName}>{item.nama}</Text>
                  {item.kelas ? <Text style={styles.pickerItemSub}>{item.kelas}</Text> : null}
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyPicker}>Tidak ada data siswi.</Text>}
            />
          </View>
        </View>
      </Modal>

      <Modal animationType="fade" transparent visible={qualityError !== null} onRequestClose={() => setQualityError(null)}>
        <View style={styles.modalBackdropCenter}>
          <View style={styles.errorModal}>
            <ShieldAlert size={48} color={COLORS.severe} style={{ marginBottom: 16 }} />
            <Text style={styles.errorModalTitle}>Kualitas Foto Kurang Baik</Text>
            <Text style={styles.errorModalDesc}>{qualityError}</Text>
            <Button title="Coba Foto Ulang" onPress={() => setQualityError(null)} variant="danger" fullWidth />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  hiddenCameraContainer: { position: 'absolute', left: -9999, top: -9999, width: 1, height: 1, opacity: 0 },
  cameraPreview: { flex: 1 },
  overlayGuideContainer: { position: 'absolute', justifyContent: 'center', alignItems: 'center', width, height: height * 0.45 },
  overlayGuideBox: { width: 260, height: 150, justifyContent: 'center', alignItems: 'center' },
  bracketTL: { position: 'absolute', top: 0, left: 0, width: 30, height: 30, borderTopWidth: 4, borderLeftWidth: 4, borderColor: COLORS.primary, borderTopLeftRadius: 16 },
  bracketTR: { position: 'absolute', top: 0, right: 0, width: 30, height: 30, borderTopWidth: 4, borderRightWidth: 4, borderColor: COLORS.primary, borderTopRightRadius: 16 },
  bracketBL: { position: 'absolute', bottom: 0, left: 0, width: 30, height: 30, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: COLORS.primary, borderBottomLeftRadius: 16 },
  bracketBR: { position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderBottomWidth: 4, borderRightWidth: 4, borderColor: COLORS.primary, borderBottomRightRadius: 16 },
  guideText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.85)', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 8, overflow: 'hidden' },
  cameraHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 10, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24 },
  cameraHeaderBtn: { backgroundColor: 'rgba(15,23,42,0.5)', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  cameraTitle: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' },
  flashText: { fontSize: 11, fontWeight: '700' },
  selectionPanel: { position: 'absolute', bottom: 140, left: 20, right: 20, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 14, padding: 12 },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textLight, textTransform: 'uppercase', marginBottom: 4 },
  selectBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderMid, borderRadius: 10, paddingHorizontal: 10, height: 40, marginBottom: 8, backgroundColor: COLORS.white },
  selectText: { flex: 1, marginLeft: 8, fontSize: 13, color: COLORS.textDark, fontWeight: '600' },
  sesiInfo: { borderWidth: 1, borderColor: COLORS.borderMid, borderRadius: 10, paddingHorizontal: 10, height: 40, justifyContent: 'center', backgroundColor: COLORS.bg },
  sesiInfoText: { fontSize: 12, color: COLORS.textMid, fontWeight: '600' },
  instructionBanner: { position: 'absolute', bottom: 86, left: 20, right: 20, backgroundColor: 'rgba(13,148,136,0.9)', borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'center' },
  instructionText: { color: COLORS.white, fontSize: 11, fontWeight: '600', flex: 1, lineHeight: 15 },
  cameraControls: { height: 120, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center' },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: COLORS.white },
  permissionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 10, textAlign: 'center' },
  permissionDesc: { fontSize: 14, color: COLORS.textLight, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  formContainer: { flex: 1, backgroundColor: COLORS.bg },
  formHeader: { backgroundColor: COLORS.white, paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 12, paddingBottom: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: COLORS.borderMid, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  formBadge: { backgroundColor: COLORS.dangerBg, paddingVertical: 4, paddingHorizontal: 12, borderRadius: 20 },
  formBadgeText: { color: COLORS.severe, fontSize: 11, fontWeight: 'bold' },
  formScroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 13, color: COLORS.textMid, lineHeight: 18, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark, marginTop: 14, marginBottom: 8 },
  subLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMid, marginTop: 6, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: COLORS.borderMid, borderRadius: 12, height: 48, paddingHorizontal: 14, backgroundColor: COLORS.white, color: COLORS.textDark, fontSize: 14 },
  segmented: { marginBottom: 8, marginTop: 4 },
  symptoms: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'flex-end' },
  modalBackdropCenter: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  pickerSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: height * 0.7, paddingBottom: 20 },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: COLORS.borderLight },
  pickerTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  pickerItem: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  pickerItemName: { fontSize: 14, fontWeight: '600', color: COLORS.textDark },
  pickerItemSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  emptyPicker: { padding: 20, color: COLORS.textLight, textAlign: 'center' },
  errorModal: { backgroundColor: COLORS.white, borderRadius: 24, padding: 24, alignItems: 'center', width: '100%', maxWidth: 320 },
  errorModalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 8, textAlign: 'center' },
  errorModalDesc: { fontSize: 13, color: COLORS.textLight, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
});
