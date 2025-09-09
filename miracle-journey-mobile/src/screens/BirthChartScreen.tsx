import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Heading, Caption, Card } from "../components/StyledComponents";
import { theme } from "../styles/theme";
import { createShadow } from "../styles/helpers";
import LocationService from "../utils/LocationService";
import AstrologyService, {
  BirthData,
  BirthChart,
} from "../services/AstrologyService";

function formatDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTime(date: Date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export interface BirthChartScreenProps {
  mode?: "default" | "onboarding";
  embedded?: boolean; // when true, don't render SafeArea/Scroll wrappers background
  onDone?: (data: BirthData, chart?: BirthChart) => void;
  onSuccess?: (data: BirthData, chart: BirthChart) => void;
  navigation?: any;
  route?: any;
}

const SimpleBirthChartScreen: React.FC<BirthChartScreenProps> = ({
  mode = "default",
  embedded = false,
  onDone,
  onSuccess,
  navigation,
  route,
}) => {
  const [birthDate, setBirthDate] = useState<Date>(new Date());
  const [birthTime, setBirthTime] = useState<Date>(new Date());
  const [place, setPlace] = useState("");
  const [placeFocused, setPlaceFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const placeInputRef = useRef<any>(null);
  const suggestionClickedRef = useRef(false);
  const [isGeneratingChart, setIsGeneratingChart] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [generatedChart, setGeneratedChart] = useState<BirthChart | null>(null);
  const [generatedBirthData, setGeneratedBirthData] =
    useState<BirthData | null>(null);
  const hideSuggestionsTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Split inputs: day, month, year for date; hour, minute for time
  const [day, setDay] = useState(String(new Date().getDate()).padStart(2, "0"));
  const [month, setMonth] = useState(
    String(new Date().getMonth() + 1).padStart(2, "0")
  );
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [hour, setHour] = useState(
    String(new Date().getHours()).padStart(2, "0")
  );
  const [minute, setMinute] = useState(
    String(new Date().getMinutes()).padStart(2, "0")
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  // Web-only input validation state and refs for better UX
  const [monthError, setMonthError] = useState<string | null>(null);
  const [dayError, setDayError] = useState<string | null>(null);
  const [hourError, setHourError] = useState<string | null>(null);
  const [minuteError, setMinuteError] = useState<string | null>(null);
  const dayRef = useRef<TextInput>(null);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);
  const hourRef = useRef<TextInput>(null);
  const minuteRef = useRef<TextInput>(null);

  const dateText = useMemo(() => formatDate(birthDate), [birthDate]);
  const timeText = useMemo(() => formatTime(birthTime), [birthTime]);

  // Derived validity (web only); mobile uses native pickers
  const isWeb = Platform.OS === "web";
  const isDateFilledWeb =
    day.length > 0 && month.length > 0 && year.length >= 4;
  const isTimeFilledWeb = hour.length > 0 && minute.length > 0;
  const isDateValidWeb = isDateFilledWeb && !monthError && !dayError;
  const isTimeValidWeb = isTimeFilledWeb && !hourError && !minuteError;

  // Debounced search for city suggestions based on place input
  // --- Handlers for city suggestion keyboard and blur (web only) ---
  const handlePlaceKeyDown = (e: any) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length
      );
    } else if (e.key === "Enter" || e.key === "Tab") {
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        selectSuggestion(suggestions[highlightedIndex]);
      }
    }
  };

  const selectSuggestion = (suggestion: string) => {
    console.log("🏙️ Selecting suggestion:", suggestion);

    // Clear any pending hide timeout
    if (hideSuggestionsTimeout.current) {
      clearTimeout(hideSuggestionsTimeout.current);
    }

    // Set the place value
    const formattedPlace = LocationService.formatLocationForDisplay
      ? LocationService.formatLocationForDisplay(suggestion)
      : suggestion;

    setPlace(formattedPlace);
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    setPlaceFocused(false);
    suggestionClickedRef.current = true;

    console.log("✅ Place set to:", formattedPlace);

    // Blur the input on mobile to dismiss keyboard
    if (
      Platform.OS !== "web" &&
      placeInputRef.current &&
      placeInputRef.current.blur
    ) {
      placeInputRef.current.blur();
    }

    // Reset the click flag after a short delay
    setTimeout(() => {
      suggestionClickedRef.current = false;
    }, 100);
  };

  const handlePlaceBlur = () => {
    setPlaceFocused(false);
    // Clear any existing timeout
    if (hideSuggestionsTimeout.current) {
      clearTimeout(hideSuggestionsTimeout.current);
    }

    // Use a longer timeout for mobile to allow for touch events to complete
    hideSuggestionsTimeout.current = setTimeout(
      () => {
        if (!suggestionClickedRef.current) {
          setShowSuggestions(false);
          setHighlightedIndex(-1);
        }
        suggestionClickedRef.current = false;
      },
      Platform.OS === "web" ? 150 : 300
    );
  };

  useEffect(() => {
    const query = place.trim();
    if (!placeFocused) {
      setHighlightedIndex(-1);
      return;
    } // only search while focused to reduce noise
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setLoadingSuggestions(false);
      setHighlightedIndex(-1);
      return;
    }
    setLoadingSuggestions(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await LocationService.searchLocations(query);
        setSuggestions(results);
        setShowSuggestions(true);
        setHighlightedIndex(results.length > 0 ? 0 : -1);
      } catch (e) {
        setSuggestions([]);
        setShowSuggestions(true);
        setHighlightedIndex(-1);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);
    // cleanup
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [place, placeFocused]);

  const handleSubmit = async () => {
    const placeOk = !!place.trim();
    if (isWeb) {
      if (!isDateValidWeb || !isTimeValidWeb || !placeOk) {
        Alert.alert(
          "Invalid details",
          !placeOk
            ? "Please enter your place of birth."
            : !isDateValidWeb
            ? "Please enter a valid date (DD/MM/YYYY)."
            : "Please enter a valid time (HH:MM)."
        );
        return;
      }
    } else if (!placeOk) {
      Alert.alert("Missing info", "Please enter your place of birth.");
      return;
    }

    setIsGeneratingChart(true);
    setChartError(null);

    try {
      // Get coordinates for the location
      const locationCoords = await LocationService.getLocationCoordinates(
        place.trim()
      );

      if (!locationCoords) {
        throw new Error(
          "Could not find coordinates for the specified location. Please try a different location."
        );
      }

      // Prepare birth data
      const birthData: BirthData = {
        birth_date: formatDate(birthDate),
        birth_time: formatTime(birthTime) + ":00", // Add seconds
        birth_place: place.trim(),
        latitude: locationCoords.latitude,
        longitude: locationCoords.longitude,
        timezone: locationCoords.timezone,
      };

      // Generate birth chart
      const chart = await AstrologyService.generateBirthChart(birthData);

      if (chart.error) {
        throw new Error(chart.error);
      }

      // Store the generated chart to display it
      setGeneratedChart(chart);
      setGeneratedBirthData(birthData);
      console.log("✨ Birth chart generated successfully!");
    } catch (e: any) {
      const msg = e?.message || "Failed to generate birth chart.";
      setChartError(msg);
      Alert.alert("Error", msg);
    } finally {
      setIsGeneratingChart(false);
    }
  };

  const handleContinueToApp = async () => {
    try {
      if (generatedBirthData && generatedChart) {
        // Store birth data in AsyncStorage for persistence
        await AsyncStorage.setItem(
          "@birth_data",
          JSON.stringify(generatedBirthData)
        );
        console.log("💾 Birth data saved to storage");

        // Call onSuccess if provided (for navigation flow)
        if (onSuccess) {
          onSuccess(generatedBirthData, generatedChart);
        } else if (onDone) {
          onDone(generatedBirthData, generatedChart);
        }
      }
    } catch (error) {
      console.error("❌ Error saving birth data:", error);
      Alert.alert("Error", "Failed to save your birth data. Please try again.");
    }
  };

  // Helpers to keep date inputs in sync with the Date object (web only)
  const setDateParts = (dStr: string, mStr: string, yStr: string) => {
    const yNum = parseInt(yStr, 10) || new Date().getFullYear();
    let mNum = parseInt(mStr, 10);
    if (isNaN(mNum) || mNum < 1) mNum = 1;
    if (mNum > 12) mNum = 12;
    const maxDay = new Date(yNum, mNum, 0).getDate();
    let dNum = parseInt(dStr, 10);
    if (isNaN(dNum) || dNum < 1) dNum = 1;
    if (dNum > maxDay) dNum = maxDay;
    const dd = String(dNum).padStart(2, "0");
    const mm = String(mNum).padStart(2, "0");
    setDay(dd);
    setMonth(mm);
    setYear(String(yNum));
    const next = new Date(birthDate);
    next.setFullYear(yNum, mNum - 1, dNum);
    if (!isNaN(next.getTime())) setBirthDate(next);
  };

  const normalizeDayOnBlur = () => {
    if (day.length === 0) return;
    const yNum = parseInt(year, 10) || new Date().getFullYear();
    let mNum = parseInt(month, 10);
    if (isNaN(mNum) || mNum < 1) mNum = 1;
    if (mNum > 12) mNum = 12;
    const maxDay = new Date(yNum, mNum, 0).getDate();
    let dNum = parseInt(day, 10);
    if (isNaN(dNum) || dNum < 1) dNum = 1;
    if (dNum > maxDay) dNum = maxDay;
    const dd = String(dNum).padStart(2, "0");
    if (dd !== day) setDay(dd);
    if (month && year.length >= 4) setDateParts(dd, month, year);
  };

  const normalizeMonthOnBlur = () => {
    if (month.length === 0) return;
    let mNum = parseInt(month, 10);
    if (isNaN(mNum) || mNum < 1) mNum = 1;
    if (mNum > 12) mNum = 12;
    const mm = String(mNum).padStart(2, "0");
    if (mm !== month) setMonth(mm);
    const yNum = parseInt(year, 10) || new Date().getFullYear();
    const maxDay = new Date(yNum, mNum, 0).getDate();
    let dNum = parseInt(day, 10);
    if (isNaN(dNum) || dNum < 1) dNum = 1;
    if (dNum > maxDay) {
      dNum = maxDay;
      setDay(String(dNum).padStart(2, "0"));
    }
    if (day && year.length >= 4) setDateParts(day, mm, year);
  };
  const normalizeYearOnBlur = () => {
    if (year.length === 0) return;
    // No hard clamp on year; ensure at least 4 digits for sync
    if (year.length < 4) return;
    if (day && month) setDateParts(day, month, year);
  };
  const normalizeHourOnBlur = () => {
    if (hour.length === 0) return;
    let h = parseInt(hour, 10);
    if (isNaN(h) || h < 0) h = 0;
    if (h > 23) h = 23;
    const hh = String(h).padStart(2, "0");
    if (hh !== hour) setHour(hh);
    setHourError(null);
    if (minute.length === 2) setTimeParts(hh, minute);
  };
  const normalizeMinuteOnBlur = () => {
    if (minute.length === 0) return;
    let m = parseInt(minute, 10);
    if (isNaN(m) || m < 0) m = 0;
    if (m > 59) m = 59;
    const mm = String(m).padStart(2, "0");
    if (mm !== minute) setMinute(mm);
    setMinuteError(null);
    if (hour.length === 2) setTimeParts(hour, mm);
  };

  const setTimeParts = (hStr: string, minStr: string) => {
    const h = parseInt(hStr, 10);
    const mm = parseInt(minStr, 10);
    if (!isNaN(h) && !isNaN(mm)) {
      const next = new Date(birthTime);
      next.setHours(Math.min(Math.max(h, 0), 23));
      next.setMinutes(Math.min(Math.max(mm, 0), 59));
      if (!isNaN(next.getTime())) setBirthTime(next);
    }
  };

  const ContentRoot = embedded ? View : (SafeAreaView as any);
  const contentRootProps = embedded
    ? { style: {} }
    : { style: styles.container };

  return (
    <ContentRoot {...contentRootProps}>
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="always"
          nestedScrollEnabled={true}
        >
          {!generatedChart && (
            <>
              <Heading>Birth Details</Heading>
              <Caption>Enter your birth date, time, and place.</Caption>
            </>
          )}

          {generatedChart && (
            <>
              <Heading>Your Vedic Birth Chart</Heading>
              <Caption>
                Your personalized astrological chart has been calculated.
              </Caption>
            </>
          )}

          {!generatedChart && (
            <Card style={styles.card}>
              <Text style={styles.label}>Birth Date</Text>
              {Platform.OS === "web" ? (
                <View style={styles.inputRow}>
                  <TextInput
                    style={[styles.input, styles.inputSmall, styles.mrSm]}
                    value={day}
                    onChangeText={(t) => {
                      const v = t.replace(/[^0-9]/g, "").slice(0, 2);
                      setDay(v);
                      if (v.length === 2 && month && year.length >= 4)
                        setDateParts(v, month, year);
                    }}
                    keyboardType="number-pad"
                    placeholder="DD"
                    placeholderTextColor={theme.colors.textTertiary}
                    maxLength={2}
                    autoCorrect={false}
                    returnKeyType="next"
                    ref={dayRef}
                    onBlur={normalizeDayOnBlur}
                    onSubmitEditing={() => monthRef.current?.focus()}
                  />
                  <TextInput
                    style={[styles.input, styles.inputSmall, styles.mrSm]}
                    value={month}
                    onChangeText={(t) => {
                      const v = t.replace(/[^0-9]/g, "").slice(0, 2);
                      setMonth(v);
                      if (v.length === 2 && day && year.length >= 4)
                        setDateParts(day, v, year);
                      // Show error immediately if out of range; corrected on blur
                      const mv = parseInt(v, 10);
                      if (!isNaN(mv) && (mv < 1 || mv > 12))
                        setMonthError("Month must be 01–12");
                      else setMonthError(null);
                    }}
                    keyboardType="number-pad"
                    placeholder="MM"
                    placeholderTextColor={theme.colors.textTertiary}
                    maxLength={2}
                    autoCorrect={false}
                    returnKeyType="next"
                    ref={monthRef}
                    onBlur={normalizeMonthOnBlur}
                    onSubmitEditing={() => yearRef.current?.focus()}
                  />
                  <TextInput
                    style={[styles.input, styles.inputYear]}
                    value={year}
                    onChangeText={(t) => {
                      const v = t.replace(/[^0-9]/g, "").slice(0, 4);
                      setYear(v);
                      if (v.length >= 4 && day && month)
                        setDateParts(day, month, v);
                    }}
                    keyboardType="number-pad"
                    placeholder="YYYY"
                    placeholderTextColor={theme.colors.textTertiary}
                    maxLength={4}
                    autoCorrect={false}
                    returnKeyType="next"
                    ref={yearRef}
                    onBlur={normalizeYearOnBlur}
                    onSubmitEditing={() => hourRef.current?.focus()}
                  />
                </View>
              ) : (
                <View>
                  <TextInput
                    style={styles.input}
                    value={dateText}
                    editable={false}
                    onTouchStart={() => setShowDatePicker(true)}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={theme.colors.textTertiary}
                  />
                  {showDatePicker && (
                    <DateTimePicker
                      value={birthDate}
                      mode="date"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      maximumDate={new Date()}
                      onChange={(event, date) => {
                        setShowDatePicker(Platform.OS === "ios");
                        if (date) setBirthDate(date);
                      }}
                    />
                  )}
                </View>
              )}

              {Platform.OS === "web" && (monthError || dayError) ? (
                <Text style={styles.errorText}>{monthError || dayError}</Text>
              ) : null}

              <Text style={[styles.label, styles.labelSpacing]}>
                Birth Time
              </Text>
              {Platform.OS === "web" ? (
                <>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[styles.input, styles.inputSmall, styles.mrSm]}
                      value={hour}
                      onChangeText={(t) => {
                        const v = t.replace(/[^0-9]/g, "").slice(0, 2);
                        setHour(v);
                        if (v.length === 2 && minute.length === 2) {
                          setTimeParts(v, minute);
                        }
                        const hv = parseInt(v, 10);
                        if (!isNaN(hv) && hv > 23)
                          setHourError("Hour must be 00–23");
                        else setHourError(null);
                      }}
                      keyboardType="number-pad"
                      placeholder="HH"
                      placeholderTextColor={theme.colors.textTertiary}
                      maxLength={2}
                      autoCorrect={false}
                      returnKeyType="next"
                      ref={hourRef}
                      onBlur={normalizeHourOnBlur}
                      onSubmitEditing={() => minuteRef.current?.focus()}
                    />
                    <TextInput
                      style={[styles.input, styles.inputSmall]}
                      value={minute}
                      onChangeText={(t) => {
                        const v = t.replace(/[^0-9]/g, "").slice(0, 2);
                        setMinute(v);
                        if (v.length === 2 && hour.length === 2) {
                          setTimeParts(hour, v);
                        }
                        const mv = parseInt(v, 10);
                        if (!isNaN(mv) && mv > 59)
                          setMinuteError("Minute must be 00–59");
                        else setMinuteError(null);
                      }}
                      keyboardType="number-pad"
                      placeholder="MM"
                      placeholderTextColor={theme.colors.textTertiary}
                      maxLength={2}
                      autoCorrect={false}
                      ref={minuteRef}
                      onBlur={normalizeMinuteOnBlur}
                    />
                  </View>
                  {hourError || minuteError ? (
                    <Text style={styles.errorText}>
                      {hourError || minuteError}
                    </Text>
                  ) : null}
                </>
              ) : (
                <View>
                  <TextInput
                    style={styles.input}
                    value={timeText}
                    editable={false}
                    onTouchStart={() => setShowTimePicker(true)}
                    placeholder="HH:MM"
                    placeholderTextColor={theme.colors.textTertiary}
                  />
                  {showTimePicker && (
                    <DateTimePicker
                      value={birthTime}
                      mode="time"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={(event, date) => {
                        setShowTimePicker(Platform.OS === "ios");
                        if (date) setBirthTime(date);
                      }}
                    />
                  )}
                </View>
              )}

              <Text style={[styles.label, styles.labelSpacing]}>
                Place of Birth
              </Text>
              <TextInput
                style={styles.input}
                value={place}
                onChangeText={(t) => {
                  setPlace(t);
                  if (!showSuggestions && t.trim().length >= 2)
                    setShowSuggestions(true);
                  setHighlightedIndex(0);
                }}
                placeholder="City, State/Region, Country"
                placeholderTextColor={theme.colors.textTertiary}
                autoCapitalize="words"
                autoCorrect={false}
                onFocus={() => {
                  setPlaceFocused(true);
                  if (place.trim().length >= 2) setShowSuggestions(true);
                }}
                onBlur={handlePlaceBlur}
                ref={placeInputRef}
              />
              {showSuggestions && (
                <View style={styles.suggestionsContainer}>
                  {loadingSuggestions ? (
                    <View style={styles.suggestionRowCentered}>
                      <ActivityIndicator color={theme.colors.primary} />
                      <Text style={styles.suggestionLoadingText}>
                        Searching…
                      </Text>
                    </View>
                  ) : suggestions.length > 0 ? (
                    <View style={styles.suggestionsList}>
                      {suggestions.map((s, idx) =>
                        Platform.OS === "web" ? (
                          <div
                            key={`${s}-${idx}`}
                            id={`suggestion-${idx}`}
                            style={{
                              ...styles.suggestionRow,
                              backgroundColor:
                                idx === highlightedIndex
                                  ? theme.colors.accent + "22"
                                  : styles.suggestionRow.backgroundColor,
                              cursor: "pointer",
                            }}
                            onMouseDown={() => {
                              suggestionClickedRef.current = true;
                            }}
                            onClick={() => selectSuggestion(s)}
                            role="option"
                            aria-selected={idx === highlightedIndex}
                          >
                            <span style={styles.suggestionText}>{s}</span>
                          </div>
                        ) : (
                          <TouchableOpacity
                            key={`${s}-${idx}`}
                            activeOpacity={0.7}
                            onPressIn={() => {
                              // Clear any existing timeout when touch starts
                              if (hideSuggestionsTimeout.current) {
                                clearTimeout(hideSuggestionsTimeout.current);
                              }
                              suggestionClickedRef.current = true;
                            }}
                            onPress={() => {
                              selectSuggestion(s);
                            }}
                            style={[
                              styles.suggestionRow,
                              idx === highlightedIndex && {
                                backgroundColor: theme.colors.accent + "22",
                              },
                            ]}
                          >
                            <Text style={styles.suggestionText}>{s}</Text>
                          </TouchableOpacity>
                        )
                      )}
                    </View>
                  ) : (
                    <View style={styles.suggestionRowCentered}>
                      <Text style={styles.suggestionEmptyText}>No matches</Text>
                    </View>
                  )}
                  <Text style={styles.attribution}>
                    Sources: GeoNames (offline) · OpenStreetMap (online)
                  </Text>
                </View>
              )}
            </Card>
          )}

          {!generatedChart && (
            <Button
              title={
                isGeneratingChart
                  ? "Generating Chart..."
                  : "Generate Birth Chart"
              }
              onPress={handleSubmit}
              disabled={
                isGeneratingChart ||
                (isWeb
                  ? !(isDateValidWeb && isTimeValidWeb && !!place.trim())
                  : !place.trim())
              }
              style={styles.submitButton}
            />
          )}

          {isGeneratingChart && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>
                Calculating Vedic birth chart...
              </Text>
            </View>
          )}

          {chartError && (
            <Card style={styles.errorCard}>
              <Text style={styles.errorTitle}>Chart Generation Error</Text>
              <Text style={styles.errorText}>{chartError}</Text>
            </Card>
          )}

          {/* Birth Chart Display Section */}
          {generatedChart && generatedBirthData && (
            <Card style={styles.chartCard}>
              <Text style={styles.sectionTitle}>🌟 Your Vedic Birth Chart</Text>

              {/* Birth Data Summary */}
              <View style={styles.chartSection}>
                <Text style={styles.chartData}>
                  Born: {generatedBirthData.birth_date} at{" "}
                  {generatedBirthData.birth_time}
                </Text>
                <Text style={styles.chartSubData}>
                  Place: {generatedBirthData.birth_place}
                </Text>
                <Text style={styles.chartSubData}>
                  Coordinates:{" "}
                  {generatedBirthData.latitude?.toFixed(4) || "N/A"}°,{" "}
                  {generatedBirthData.longitude?.toFixed(4) || "N/A"}°
                </Text>
              </View>

              {/* Planets Section */}
              {generatedChart.planets && generatedChart.planets.length > 0 && (
                <View style={styles.chartSection}>
                  <Text style={styles.sectionTitle}>Planetary Positions</Text>

                  {/* Header Row */}
                  <View style={[styles.planetRow, styles.planetHeaderRow]}>
                    <Text style={styles.planetColName}>Planet</Text>
                    <Text style={styles.planetCol}>Sign</Text>
                    <Text style={styles.planetCol}>House</Text>
                    <Text style={styles.planetCol}>Position</Text>
                  </View>

                  {/* Planet Rows */}
                  {generatedChart.planets.map((planet, index) => (
                    <View key={index} style={styles.planetRow}>
                      <Text style={styles.planetName}>
                        {planet.name}
                        {planet.retrograde && (
                          <Text style={styles.retrogradeText}> R</Text>
                        )}
                      </Text>
                      <Text style={styles.planetSign}>{planet.sign}</Text>
                      <Text style={styles.planetCol}>{planet.house}</Text>
                      <Text style={styles.planetCol}>
                        {planet.longitude
                          ? `${planet.longitude.toFixed(2)}°`
                          : "-"}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Houses Section */}
              {generatedChart.houses && generatedChart.houses.length > 0 && (
                <View style={styles.chartSection}>
                  <Text style={styles.sectionTitle}>House Cusps</Text>
                  {generatedChart.houses.slice(0, 6).map((house, index) => (
                    <View key={index} style={styles.planetRow}>
                      <Text style={styles.planetName}>
                        House {house.number}
                      </Text>
                      <Text style={styles.planetSign}>{house.sign}</Text>
                      <Text style={styles.planetCol}>
                        {house.longitude
                          ? `${house.longitude.toFixed(2)}°`
                          : "-"}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Continue Button */}
              <Button
                title="Continue to Mytreya ✨"
                onPress={handleContinueToApp}
                style={[styles.submitButton, styles.continueButton]}
              />
            </Card>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ContentRoot>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex1: { flex: 1 },
  content: {
    padding: theme.spacing.lg,
  },
  card: {
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.card,
    ...createShadow(2, theme.colors.primary, 0.1),
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.sm,
    marginBottom: theme.spacing.xs,
  },
  labelSpacing: {
    marginTop: theme.spacing.md,
  },
  input: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.surfaceSecondary,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: "transparent",
    minHeight: 48,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputSmall: {
    width: 72,
  },
  inputYear: {
    width: 100,
  },
  mrSm: {
    marginRight: theme.spacing.xs,
  },
  submitButton: {
    marginTop: theme.spacing.xl,
    backgroundColor: theme.colors.accent,
  },
  errorText: {
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  suggestionsContainer: {
    position: "relative",
    marginTop: 6,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: theme.colors.borderSecondary,
    ...createShadow(3, theme.colors.primary, 0.12),
    zIndex: 10,
    elevation: 10, // For Android shadow
  },
  suggestionsList: {
    maxHeight: 220,
  },
  suggestionRow: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg, // Increased for better touch target
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSecondary,
    backgroundColor: theme.colors.surfaceSecondary,
    minHeight: 48, // Ensure minimum touch target size
  },
  suggestionRowCentered: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  suggestionText: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.md,
  },
  suggestionLoadingText: {
    marginLeft: 8,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.sm,
  },
  suggestionEmptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.sm,
  },
  attribution: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    color: theme.colors.textTertiary,
    fontSize: theme.typography.sizes.xs,
  },
  // New styles for birth chart display
  loadingContainer: {
    marginTop: theme.spacing.lg,
    alignItems: "center",
    padding: theme.spacing.lg,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.md,
  },
  errorCard: {
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.card,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
    ...createShadow(2, theme.colors.error, 0.1),
  },
  errorTitle: {
    color: theme.colors.error,
    fontSize: theme.typography.sizes.lg,
    fontWeight: "bold",
    marginBottom: theme.spacing.sm,
  },
  chartCard: {
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.card,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    ...createShadow(3, theme.colors.primary, 0.15),
  },
  chartSection: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSecondary,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.lg,
    fontWeight: "bold",
    marginBottom: theme.spacing.md,
  },
  chartData: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.md,
    fontWeight: "500",
    marginBottom: theme.spacing.xs,
  },
  chartSubData: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.sm,
    marginBottom: theme.spacing.xs,
  },
  planetRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.xs,
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.borderRadius.sm,
  },
  planetHeaderRow: {
    backgroundColor: theme.colors.surfaceSecondary,
    borderRadius: theme.borderRadius.sm,
  },
  planetCol: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.sm,
    flex: 1,
    textAlign: "center",
  },
  planetColName: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
    flex: 1.2,
    textAlign: "left",
  },
  planetName: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.md,
    fontWeight: "500",
    flex: 1,
  },
  planetSign: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.sm,
    flex: 1.5,
    textAlign: "center",
  },
  planetHouse: {
    color: theme.colors.textTertiary,
    fontSize: theme.typography.sizes.sm,
    flex: 1,
    textAlign: "right",
  },
  retrogradeText: {
    color: theme.colors.error,
    fontSize: theme.typography.sizes.xs,
    fontWeight: "bold",
    marginLeft: theme.spacing.xs,
  },
  continueButton: {
    backgroundColor: theme.colors.primary,
    marginTop: theme.spacing.lg,
  },
});

// Note: Backend returns sidereal-only values (longitude, sign, dms). Tropical values are not provided.

export default SimpleBirthChartScreen;
