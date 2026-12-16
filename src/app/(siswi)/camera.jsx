import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  verifyImageQuality,
  runPhase1CNN,
  runPhase2MLP,
  NO_ANEMIA_RECOMMENDATION,
} from '../../utils/classifier';
import { saveSkrining } from '../../utils/storage';
import { Camera as CameraIcon, ShieldAlert, X, Info, RefreshCw } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getKategoriLabel } from '../../constants/anemia';
import ClinicalForm from '../../components/organisms/ClinicalForm';
import ScanResultView from '../../components/organisms/ScanResultView';
import LoadingView from '../../components/atoms/LoadingView';
import Button from '../../components/atoms/Button';
import Badge from '../../components/atoms/Badge';

const FALLBACK_URI = 'mock://eye-conjunctiva-sample.jpg';
const { width, height } = Dimensions.get('window');

const toNumber = (value) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

const parseHb = (value) => {
  const cleaned = String(value ?? '').trim().replace(',', '.');
  if (!cleaned) return undefined;
  const number = Number(cleaned);
  return Number.isFinite(number) && number > 0 ? number : null;
};

export default function SiswiCameraScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const savingRef = useRef(false);
  const savedRef = useRef(null);

  const [step, setStep] = useState('camera');
  const [flash, setFlash] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [photoUri, setPhotoUri] = useState(null);
  const [cnnResult, setCnnResult] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const [savedRecord, setSavedRecord] = useState(null);
  const [qualityError, setQualityError] = useState(null);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [kadarHb, setKadarHb] = useState('');
  const [catatan, setCatatan] = useState('');
  const [age, setAge] = useState('');
  const [menstrualRegularity, setMenstrualRegularity] = useState('Teratur');
  const [menstrualDuration, setMenstrualDuration] = useState('');
  const [padsPerDay, setPadsPerDay] = useState('');
  const [menstrualVolume, setMenstrualVolume] = useState('Normal');
  const [ttdCompliance, setTtdCompliance] = useState('Rutin');
  const [foodFrequency, setFoodFrequency] = useState('Cukup');
  const [symptoms, setSymptoms] = useState([]);

  useEffect(() => {
    let timer;
    if (isFocused && step === 'camera') {
      setIsCameraActive(true);
      setFlash(true);
    } else {
      setFlash(false);
      timer = setTimeout(() => setIsCameraActive(false), 300);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isFocused, step]);

  const buildAnswers = () => ({
    age: toNumber(age),
    menstrualRegularity,
    menstrualDuration: toNumber(menstrualDuration),
    padsPerDay: toNumber(padsPerDay),
    menstrualVolume,
    ttdCompliance,
    foodFrequency,
    symptoms,
  });

  const saveNow = async (hasil) => {
    if (savedRef.current || savingRef.current) return savedRef.current;
    const hb = parseHb(kadarHb);
    if (hb === null) {
      Alert.alert('Kadar Hb Tidak Valid', 'Masukkan angka kadar Hb yang benar, contoh 11.5.');
      return null;
    }

    savingRef.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      const values = {
        fotoUrl: photoUri || FALLBACK_URI,
        confidence: Number(hasil?.confidence ?? 0),
        kategori: hasil?.result || 'normal',
        catatan: catatan.trim(),
        answers: buildAnswers(),
        tanggalSkrining: new Date().toISOString(),
      };
      if (hb !== undefined) values.kadarHb = hb;
      const saved = await saveSkrining(values);
      savedRef.current = saved || true;
      setSavedRecord(savedRef.current);
      return savedRef.current;
    } catch (e) {
      const message = e?.message || 'Gagal menyimpan skrining.';
      setSaveError(message);
      Alert.alert('Gagal Menyimpan', message);
      return null;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const completeAnalysis = async (hasil) => {
    setFinalResult(hasil);
    setStep('result');
    await saveNow(hasil);
  };

  const startAnalysis = async (uri) => {
    setPhotoUri(uri);
    setError(null);
    try {
      setStep('quality_check');
      setLoadingText('Memverifikasi kualitas foto...');
      const quality = await verifyImageQuality(uri);
      if (!quality.success) {
        setQualityError(quality.reason);
        setStep('camera');
        return;
      }

      setStep('phase1');
      setLoadingText('Menganalisis foto konjungtiva...');
      const cnn = await runPhase1CNN(uri);
      setCnnResult(cnn);
      setStep('form');
    } catch (e) {
      setError(e?.message || 'Analisis foto gagal. Silakan coba lagi.');
      setStep('camera');
    }
  };

  const handleCapture = async () => {
    setCameraReady(false);
    setStep('quality_check');
    let uri = FALLBACK_URI;
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.8 });
      uri = photo?.uri || FALLBACK_URI;
    } catch (e) {
      console.warn('Gagal capture kamera asli, menggunakan mock-fallback:', e?.message);
    }
    await startAnalysis(uri);
  };

  const fieldSetters = {
    age: setAge,
    menstrualRegularity: setMenstrualRegularity,
    menstrualDuration: setMenstrualDuration,
    padsPerDay: setPadsPerDay,
    menstrualVolume: setMenstrualVolume,
    ttdCompliance: setTtdCompliance,
    foodFrequency: setFoodFrequency,
  };

  const handleFieldChange = (key, value) => {
    const setter = fieldSetters[key];
    if (setter) setter(value);
  };

  const submitClinicalForm = async () => {
    if (!age.trim() || !menstrualDuration.trim() || !padsPerDay.trim()) {
      Alert.alert('Belum Lengkap', 'Lengkapi usia, durasi menstruasi, dan frekuensi pembalut.');
      return;
    }
    if (parseHb(kadarHb) === null) {
      Alert.alert('Kadar Hb Tidak Valid', 'Masukkan angka kadar Hb yang benar, contoh 11.5.');
      return;
    }

    setStep('phase2');
    setLoadingText('Menghitung tingkat keparahan...');
    try {
      const mlp = await runPhase2MLP(buildAnswers());
      const hasil =
        cnnResult?.isAnemic === false
          ? { ...NO_ANEMIA_RECOMMENDATION, yesCount: 0 }
          : mlp;
      await completeAnalysis(hasil);
    } catch (e) {
      setError(e?.message || 'Analisis klinis gagal. Silakan coba lagi.');
      setStep('form');
    }
  };

  const resetScreen = () => {
    savedRef.current = null;
    savingRef.current = false;
    setStep('camera');
    setCameraReady(false);
    setPhotoUri(null);
    setCnnResult(null);
    setFinalResult(null);
    setSavedRecord(null);
    setQualityError(null);
    setError(null);
    setSaveError(null);
    setSaving(false);
    setKadarHb('');
    setCatatan('');
    setAge('');
    setMenstrualRegularity('Teratur');
    setMenstrualDuration('');
    setPadsPerDay('');
    setMenstrualVolume('Normal');
    setTtdCompliance('Rutin');
    setFoodFrequency('Cukup');
    setSymptoms([]);
  };

  if (!permission) return <LoadingView text="Memuat izin kamera..." />;

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <ShieldAlert size={54} color={COLORS.severe} style={styles.permissionIcon} />
        <Text style={styles.permissionTitle}>Akses Kamera Diperlukan</Text>
        <Text style={styles.permissionDesc}>
          Izinkan kamera untuk memfoto konjungtiva mata sebelum melakukan skrining mandiri.
        </Text>
        <Button title="Izinkan Kamera" onPress={requestPermission} fullWidth style={styles.permissionButton} />
        <Button
          title="Gunakan Foto Contoh"
          onPress={() => startAnalysis(FALLBACK_URI)}
          variant="outline"
          fullWidth
          style={styles.permissionButton}
        />
        <Button title="Kembali" onPress={() => router.back()} variant="ghost" fullWidth />
      </View>
    );
  }

  const isCameraHidden = !isFocused || step !== 'camera';

  return (
    <View style={styles.container}>
      {step === 'camera' ? (
        <View style={styles.cameraContainer}>
          {isCameraActive ? (
            <CameraView
              style={styles.cameraPreview}
              ref={cameraRef}
              facing="back"
              flash={flash ? 'on' : 'off'}
              enableTorch={flash}
              onCameraReady={() => setCameraReady(true)}
            />
          ) : null}

          {!isCameraHidden ? (
            <>
              <View style={styles.overlayGuideContainer}>
                <View style={styles.overlayGuideBox}>
                  <View style={styles.bracketTL} />
                  <View style={styles.bracketTR} />
                  <View style={styles.bracketBL} />
                  <View style={styles.bracketBR} />
                  <Text style={styles.guideText}>Posisikan Kelopak Mata Di Sini</Text>
                </View>
              </View>

              <View style={styles.cameraHeader}>
                <TouchableOpacity style={styles.cameraHeaderBtn} onPress={() => router.back()}>
                  <X size={20} color={COLORS.white} />
                </TouchableOpacity>
                <Text style={styles.cameraTitle}>Skrining Mandiri</Text>
                <TouchableOpacity style={styles.cameraHeaderBtn} onPress={() => setFlash(!flash)}>
                  <Text style={[styles.flashText, { color: flash ? COLORS.warning : COLORS.white }]}>
                    {flash ? 'FLASH' : 'OFF'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.instructionBanner}>
                <Info size={14} color={COLORS.primaryBorder} style={styles.instructionIcon} />
                <Text style={styles.instructionText}>
                  Tarik kelopak mata bawah sampai bagian dalam yang merah/pucat terlihat jelas.
                </Text>
              </View>

              {error ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{error}</Text>
                  <TouchableOpacity onPress={() => setError(null)}>
                    <Text style={styles.errorClose}>Tutup</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={styles.cameraControls}>
                <TouchableOpacity style={styles.shutter} onPress={handleCapture}>
                  <CameraIcon size={26} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.cameraHint}>
                  {cameraReady ? 'Ketuk untuk mengambil foto' : 'Menyiapkan kamera...'}
                </Text>
              </View>
            </>
          ) : null}
        </View>
      ) : null}

      {['quality_check', 'phase1', 'phase2'].includes(step) ? (
        <LoadingView
          text={loadingText}
          subtext="Mohon tunggu, proses simulasi AI berjalan pada perangkat."
        />
      ) : null}

      {step === 'form' ? (
        <View style={styles.formContainer}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>Data Klinis</Text>
            <Badge label={cnnResult?.isAnemic ? 'Terindikasi anemia' : 'Konjungtiva sehat'} variant={cnnResult?.isAnemic ? 'critical' : 'healthy'} />
          </View>
          <ScrollView contentContainerStyle={styles.formScroll}>
            <ClinicalForm
              value={{
                kadarHb,
                catatan,
                age,
                menstrualRegularity,
                menstrualDuration,
                padsPerDay,
                menstrualVolume,
                ttdCompliance,
                foodFrequency,
                symptoms,
              }}
              onChange={handleFieldChange}
              onToggleSymptom={(id) =>
                setSymptoms((prev) =>
                  prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                )
              }
              onSubmit={submitClinicalForm}
              intro="Lengkapi kuesioner berikut. Kadar Hb bersifat opsional, tetapi membantu mencatat kondisi terakhir."
              submitLabel="Analisis & Simpan Otomatis"
              topContent={
                <View style={styles.extraForm}>
                  <Text style={styles.extraLabel}>Kadar Hb (opsional, g/dL)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Contoh: 11.5"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    value={kadarHb}
                    onChangeText={setKadarHb}
                  />
                  <Text style={styles.extraLabel}>Catatan (opsional)</Text>
                  <TextInput
                    style={[styles.input, styles.catatanInput]}
                    placeholder="Contoh: pusing saat berdiri"
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    value={catatan}
                    onChangeText={setCatatan}
                  />
                </View>
              }
            />
          </ScrollView>
        </View>
      ) : null}

      {step === 'result' && finalResult ? (
        <View style={styles.resultContainer}>
          <View style={styles.hbSummary}>
            <Text style={styles.hbSummaryLabel}>Kadar Hb tercatat</Text>
            <Text style={styles.hbSummaryValue}>
              {kadarHb.trim() ? `${parseHb(kadarHb)} g/dL` : 'Tidak diinput'}
            </Text>
            {catatan.trim() ? <Text style={styles.hbSummaryCatatan}>Catatan: {catatan.trim()}</Text> : null}
          </View>
          <ScanResultView
            finalResult={finalResult}
            cnnResult={cnnResult}
            age={age}
            style={styles.resultView}
            saveLabel={saving ? 'Menyimpan...' : saveError ? 'Coba Simpan Ulang' : 'Lihat Riwayat'}
            onSave={saving ? () => {} : saveError ? () => saveNow(finalResult) : () => router.replace('/(siswi)/riwayat')}
            warningActionLabel={finalResult.result !== 'normal' ? 'Lihat Riwayat Minum Obat' : undefined}
            onWarningAction={() => router.push('/(siswi)/obat')}
            onRetry={resetScreen}
          />
          {savedRecord && !saveError ? (
            <View style={styles.savedNote}>
              <Text style={styles.savedNoteText}>
                Tersimpan otomatis sebagai skrining {getKategoriLabel(finalResult.result)}.
              </Text>
            </View>
          ) : null}
          {saveError ? (
            <View style={styles.saveErrorNote}>
              <Text style={styles.saveErrorText}>{saveError}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <Modal
        animationType="fade"
        transparent
        visible={qualityError !== null}
        onRequestClose={() => setQualityError(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.errorModal}>
            <ShieldAlert size={44} color={COLORS.severe} style={styles.errorModalIcon} />
            <Text style={styles.errorModalTitle}>Kualitas Foto Kurang Baik</Text>
            <Text style={styles.errorModalDesc}>{qualityError}</Text>
            <Button
              title="Coba Foto Ulang"
              onPress={() => setQualityError(null)}
              variant="danger"
              fullWidth
            />
            <Button
              title="Gunakan Foto Contoh"
              onPress={() => {
                setQualityError(null);
                startAnalysis(FALLBACK_URI);
              }}
              variant="outline"
              fullWidth
              style={styles.modalSecondButton}
            />
          </View>
        </View>
      </Modal>

      {step !== 'camera' && step !== 'result' ? (
        <TouchableOpacity style={styles.cancelButton} onPress={resetScreen}>
          <RefreshCw size={16} color={COLORS.textMid} />
          <Text style={styles.cancelText}>Batalkan</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  cameraPreview: { flex: 1 },
  overlayGuideContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width,
    height: height * 0.5,
  },
  overlayGuideBox: { width: 260, height: 150, alignItems: 'center', justifyContent: 'center' },
  bracketTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 30,
    height: 30,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: COLORS.primary,
    borderTopLeftRadius: 16,
  },
  bracketTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 30,
    height: 30,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: COLORS.primary,
    borderTopRightRadius: 16,
  },
  bracketBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 30,
    height: 30,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: COLORS.primary,
    borderBottomLeftRadius: 16,
  },
  bracketBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: COLORS.primary,
    borderBottomRightRadius: 16,
  },
  guideText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  cameraHeader: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  cameraHeaderBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15,23,42,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraTitle: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' },
  flashText: { fontSize: 11, fontWeight: '700' },
  instructionBanner: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(13,148,136,0.92)',
    borderRadius: 14,
    padding: 12,
  },
  instructionIcon: { marginRight: 6 },
  instructionText: { flex: 1, color: COLORS.white, fontSize: 11, fontWeight: '600', lineHeight: 15 },
  errorBanner: {
    position: 'absolute',
    bottom: 190,
    left: 20,
    right: 20,
    borderRadius: 12,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    padding: 12,
  },
  errorBannerText: { color: COLORS.danger, fontSize: 11, lineHeight: 16 },
  errorClose: { color: COLORS.primary, fontWeight: '700', fontSize: 11, marginTop: 6 },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 112,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraHint: { color: COLORS.white, opacity: 0.75, fontSize: 10, marginTop: 6 },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    padding: 32,
  },
  permissionIcon: { marginBottom: 16 },
  permissionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, textAlign: 'center' },
  permissionDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 10,
    marginBottom: 24,
  },
  permissionButton: { marginBottom: 12 },
  formContainer: { flex: 1, backgroundColor: COLORS.bg },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 12,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderColor: COLORS.borderMid,
  },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  formScroll: { padding: 20, paddingBottom: 40 },
  extraForm: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    padding: 16,
    marginBottom: 8,
  },
  extraLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, marginBottom: 8, marginTop: 10 },
  input: {
    minHeight: 46,
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.white,
    color: COLORS.textDark,
    fontSize: 14,
  },
  catatanInput: { minHeight: 70, textAlignVertical: 'top', paddingTop: 12 },
  resultContainer: { flex: 1, backgroundColor: COLORS.bg },
  resultView: { flex: 1 },
  hbSummary: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    marginHorizontal: 24,
    marginTop: Platform.OS === 'ios' ? 52 : (StatusBar.currentHeight || 24) + 16,
    padding: 14,
  },
  hbSummaryLabel: { fontSize: 11, color: COLORS.textLight, fontWeight: '700', textTransform: 'uppercase' },
  hbSummaryValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },
  hbSummaryCatatan: { fontSize: 12, color: COLORS.textMid, marginTop: 6 },
  savedNote: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    marginHorizontal: 24,
    marginBottom: 12,
    padding: 10,
  },
  savedNoteText: { color: '#047857', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  saveErrorNote: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: 12,
    marginHorizontal: 24,
    marginBottom: 12,
    padding: 10,
  },
  saveErrorText: { color: COLORS.danger, fontSize: 11, textAlign: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorModal: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  errorModalIcon: { marginBottom: 12 },
  errorModalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark, textAlign: 'center' },
  errorModalDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 20,
  },
  modalSecondButton: { marginTop: 10 },
  cancelButton: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cancelText: { fontSize: 12, fontWeight: '700', color: COLORS.textMid, marginLeft: 6 },
});
