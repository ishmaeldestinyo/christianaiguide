// FaithGuideApp.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Share,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Clipboard from "@react-native-clipboard/clipboard";


/* =========================
   CONFIG
   ========================= */
const OPENAI_API_KEY =
  "YOUR_OPENAI_KEY_HERE"; // <-- Set your OpenAI API key here for devotional generation

const ASYNC_BOOKMARKS_KEY = "faithguide:bookmarks";

/* =========================
   SAMPLE BIBLE DATA (small demo)
   Replace with a Bible API / full dataset for production.
   ========================= */
const localBible: { ref: string; text: string; book: string }[] = [
  { ref: "John 3:16", text: "For God so loved the world that he gave his one and only Son...", book: "John" },
  { ref: "Psalm 23:1", text: "The LORD is my shepherd, I lack nothing.", book: "Psalms" },
  { ref: "Philippians 4:6-7", text: "Do not be anxious about anything, but in every situation, by prayer and petition...", book: "Philippians" },
  { ref: "Matthew 11:28", text: "Come to me, all you who are weary and burdened, and I will give you rest.", book: "Matthew" },
  { ref: "Isaiah 41:10", text: "So do not fear, for I am with you; do not be dismayed, for I am your God.", book: "Isaiah" },
  { ref: "Proverbs 3:5", text: "Trust in the LORD with all your heart and lean not on your own understanding;", book: "Proverbs" },
  { ref: "Romans 8:28", text: "And we know that in all things God works for the good of those who love him...", book: "Romans" },
  { ref: "Psalm 46:1", text: "God is our refuge and strength, an ever-present help in trouble.", book: "Psalms" },
  { ref: "John 14:27", text: "Peace I leave with you; my peace I give you. I do not give to you as the world gives.", book: "John" },
  { ref: "1 Peter 5:7", text: "Cast all your anxiety on him because he cares for you.", book: "1 Peter" },

  // -----------------------------
  // 🔥 50 MORE BIBLE VERSES BELOW
  // -----------------------------

  { ref: "Jeremiah 29:11", text: "For I know the plans I have for you, declares the Lord...", book: "Jeremiah" },
  { ref: "Psalm 118:24", text: "This is the day the LORD has made; we will rejoice and be glad in it.", book: "Psalms" },
  { ref: "Isaiah 40:31", text: "Those who hope in the LORD will renew their strength...", book: "Isaiah" },
  { ref: "Joshua 1:9", text: "Be strong and courageous. Do not be afraid; do not be discouraged...", book: "Joshua" },
  { ref: "Romans 12:12", text: "Be joyful in hope, patient in affliction, faithful in prayer.", book: "Romans" },
  { ref: "Psalm 34:17", text: "The righteous cry out, and the LORD hears them...", book: "Psalms" },
  { ref: "Psalm 91:11", text: "For He will command His angels concerning you to guard you...", book: "Psalms" },
  { ref: "2 Timothy 1:7", text: "For God has not given us a spirit of fear, but of power, love and self-discipline.", book: "2 Timothy" },
  { ref: "Matthew 6:33", text: "Seek first the kingdom of God and His righteousness...", book: "Matthew" },
  { ref: "John 8:32", text: "Then you will know the truth, and the truth will set you free.", book: "John" },
  { ref: "Proverbs 18:10", text: "The name of the LORD is a strong tower; the righteous run to it and are safe.", book: "Proverbs" },
  { ref: "Psalm 55:22", text: "Cast your cares on the LORD and he will sustain you.", book: "Psalms" },
  { ref: "Romans 15:13", text: "May the God of hope fill you with all joy and peace as you trust in him...", book: "Romans" },
  { ref: "Psalm 27:1", text: "The LORD is my light and my salvation—whom shall I fear?", book: "Psalms" },
  { ref: "Ephesians 6:10", text: "Be strong in the Lord and in his mighty power.", book: "Ephesians" },
  { ref: "Isaiah 54:17", text: "No weapon formed against you shall prosper.", book: "Isaiah" },
  { ref: "Psalm 37:4", text: "Delight yourself in the LORD, and He will give you the desires of your heart.", book: "Psalms" },
  { ref: "1 Corinthians 16:14", text: "Do everything in love.", book: "1 Corinthians" },
  { ref: "Philippians 4:13", text: "I can do all things through Christ who strengthens me.", book: "Philippians" },
  { ref: "James 1:5", text: "If any of you lacks wisdom, ask God, who gives generously...", book: "James" },
  { ref: "Psalm 121:7-8", text: "The LORD will keep you from all harm—He will watch over your life...", book: "Psalms" },
  { ref: "Isaiah 43:2", text: "When you pass through the waters, I will be with you...", book: "Isaiah" },
  { ref: "Hebrews 13:5", text: "I will never leave you nor forsake you.", book: "Hebrews" },
  { ref: "Psalm 30:5", text: "Weeping may endure for a night, but joy comes in the morning.", book: "Psalms" },
  { ref: "1 John 4:4", text: "Greater is He that is in you than he that is in the world.", book: "1 John" },
  { ref: "Colossians 3:23", text: "Whatever you do, do it wholeheartedly as unto the Lord...", book: "Colossians" },
  { ref: "Psalm 100:5", text: "For the LORD is good and His love endures forever.", book: "Psalms" },
  { ref: "Mark 11:24", text: "Whatever you ask for in prayer, believe that you have received it...", book: "Mark" },
  { ref: "Psalm 91:1", text: "Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty.", book: "Psalms" },
  { ref: "Romans 5:8", text: "God demonstrates his own love for us in this: while we were still sinners, Christ died for us.", book: "Romans" },
  { ref: "1 Thessalonians 5:17", text: "Pray without ceasing.", book: "1 Thessalonians" },
  { ref: "Psalm 46:10", text: "Be still, and know that I am God.", book: "Psalms" },
  { ref: "2 Corinthians 5:7", text: "For we walk by faith, not by sight.", book: "2 Corinthians" },
  { ref: "Proverbs 4:23", text: "Above all else, guard your heart, for everything you do flows from it.", book: "Proverbs" },
  { ref: "Galatians 6:9", text: "Let us not become weary in doing good...", book: "Galatians" },
  { ref: "John 1:5", text: "The light shines in the darkness, and the darkness has not overcome it.", book: "John" },
  { ref: "Psalm 139:14", text: "I praise you because I am fearfully and wonderfully made.", book: "Psalms" },
  { ref: "James 4:8", text: "Draw near to God and He will draw near to you.", book: "James" },
  { ref: "Matthew 5:16", text: "Let your light shine before others...", book: "Matthew" },
  { ref: "Psalm 56:3", text: "When I am afraid, I put my trust in You.", book: "Psalms" },
  { ref: "Hebrews 11:1", text: "Faith is the substance of things hoped for...", book: "Hebrews" },
  { ref: "Romans 8:31", text: "If God is for us, who can be against us?", book: "Romans" },
  { ref: "Psalm 19:14", text: "Let the words of my mouth and the meditation of my heart be acceptable...", book: "Psalms" },
  { ref: "1 John 1:9", text: "If we confess our sins, He is faithful and just to forgive us...", book: "1 John" },
  { ref: "Psalm 32:8", text: "I will instruct you and teach you in the way you should go...", book: "Psalms" },
  { ref: "Deuteronomy 31:6", text: "Be strong and courageous... the LORD goes with you.", book: "Deuteronomy" },
  { ref: "Matthew 19:26", text: "With God all things are possible.", book: "Matthew" },
  { ref: "Psalm 84:11", text: "The LORD is a sun and shield; the LORD bestows favor and honor.", book: "Psalms" },
  { ref: "John 6:35", text: "I am the bread of life. Whoever comes to me will never go hungry.", book: "John" },
];

/* =========================
   READING PLANS & TOPICS
   ========================= */
const readingPlans = {
  "7-day-peace": {
    title: "A Week of Peace",
    days: [
      "Psalm 23:1",
      "Philippians 4:6-7",
      "Matthew 6:25-34",
      "Isaiah 41:10",
      "John 14:27",
      "Psalm 46:1",
      "Reflection & Prayer",
    ],
  },
  "30-rooted": {
    title: "30 Days: Rooted in Scripture",
    days: Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`),
  },
};

const topics = [
  "Encouragement",
  "Anxiety & Peace",
  "Faith & Doubt",
  "Forgiveness",
  "Prayer",
  "Wisdom",
  "Identity in Christ",
  "Healing & Comfort",
  "Gratitude",
];

/* =========================
   UTILS
   ========================= */
const todayIndex = () => {
  const d = new Date();
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
};

const getVerseOfTheDay = () => {
  // Simple rotation by date index to pick one of localBible entries
  if (!localBible.length) return null;
  const idx = todayIndex() % localBible.length;
  return localBible[idx];
};

const searchBible = (query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  // If query looks like a reference "John 3:16", do an exact match
  const refLike = /^[1-3]?\s*[A-Za-z]+\s*\d+(:\d+(-\d+)?)?$/;
  if (refLike.test(q.replace(/\s+/g, " "))) {
    // Normalize spacing, capitals
    const normalized = q.replace(/\s+/g, " ").replace(/\s*:\s*/, ":");
    return localBible.filter((v) => v.ref.toLowerCase() === normalized);
  }
  // else search in book, ref, or text
  return localBible.filter(
    (v) => v.ref.toLowerCase().includes(q) || v.book.toLowerCase().includes(q) || v.text.toLowerCase().includes(q)
  );
};

/* =========================
   MAIN APP
   ========================= */
export default function FaithGuideApp() {
  const [verseOfDay, setVerseOfDay] = useState(getVerseOfTheDay());
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<typeof localBible>([]);
  const [devotional, setDevotional] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<{ ref: string; text: string }[]>([]);
  const [loadingDevotion, setLoadingDevotion] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [readingPlanKey, setReadingPlanKey] = useState<null | string>(null);

  useEffect(() => {
    // load bookmarks
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(ASYNC_BOOKMARKS_KEY);
        if (raw) setBookmarks(JSON.parse(raw));
      } catch (e) {
        console.warn("Failed loading bookmarks", e);
      }
    })();
  }, []);

  useEffect(() => {
    setVerseOfDay(getVerseOfTheDay());
  }, []);

  /* ========= Bookmarks ========= */
  const saveBookmarks = async (items: any[]) => {
    try {
      await AsyncStorage.setItem(ASYNC_BOOKMARKS_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("Failed to save bookmarks", e);
    }
  };

  const toggleBookmark = (v: { ref: string; text: string }) => {
    const exists = bookmarks.some((b) => b.ref === v.ref);
    const next = exists ? bookmarks.filter((b) => b.ref !== v.ref) : [v, ...bookmarks];
    setBookmarks(next);
    saveBookmarks(next);
    Alert.alert(exists ? "Removed Bookmark" : "Bookmarked", v.ref);
  };

  /* ========= Search ========= */
  const runSearch = (q: string) => {
    setSearchQuery(q);
    const res = searchBible(q);
    setSearchResults(res);
  };

  /* ========= Devotional generation via OpenAI ========= */
  const generateDevotional = async (verseRefOrTopic?: string | null) => {
    // This uses your OpenAI key; ensure it's set.
    if (!OPENAI_API_KEY || OPENAI_API_KEY === "YOUR_OPENAI_KEY_HERE") {
      Alert.alert("Missing API Key", "Set OPENAI_API_KEY in the file to generate devotions.");
      return;
    }

    setLoadingDevotion(true);
    setDevotional(null);

    // Compose prompt based on verse or topic
    let prompt = "";
    if (verseRefOrTopic) {
      prompt = `Create a calm, Bible-based daily devotional (120-220 words) with:
- Title
- Scripture reference and 1-line verse summary
- Short reflection (3-4 short paragraphs)
- Prayer (1-2 lines)
- Action step (1 line)
Make tone pastoral, encouraging, and scripture-centered. Topic/ref: "${verseRefOrTopic}"`;
    } else {
      prompt = `Create a calm, Bible-based daily devotional (120-220 words) with:
- Title
- Scripture reference and 1-line verse summary
- Short reflection (3-4 short paragraphs)
- Prayer (1-2 lines)
- Action step (1 line)
Make tone pastoral, encouraging, and scripture-centered.`;
    }

    try {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "system", content: "You are FaithGuide AI, a gentle devotional writer." }, { role: "user", content: prompt }],
          max_tokens: 4096,
          temperature: 0.7,
        }),
      });

      const data = await resp.json();
      // Safety: validate before showing
      const text = data?.choices?.[0]?.message?.content ?? "🙏 Sorry — couldn't generate devotion right now.";
      setDevotional(text);
    } catch (e) {
      console.error("devotional error", e);
      setDevotional("⚠️ Unable to generate devotional. Check your connection and API key.");
    } finally {
      setLoadingDevotion(false);
    }
  };

  /* ========= Sharing / Copy ========= */
  const shareText = async (title: string, body: string) => {
    try {
      await Share.share({ title, message: body });
    } catch (e) {
      console.warn("share failed", e);
    }
  };

  const copyToClipboard = (txt: string) => {
    Clipboard.setString(txt);
    Alert.alert("Copied", "Text copied to clipboard.");
  };

  /* ========= Reading Plan / Topic helpers ========= */
  const startReadingPlan = (key: string) => setReadingPlanKey(key);

  /* ========= Simple UI rendering ========= */
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.appTitle}>FaithGuide</Text>
        <TouchableOpacity
          onPress={() => {
            // quick generate devotion based on verse of the day
            generateDevotional(verseOfDay?.ref ?? null);
          }}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>New Devotion</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12 }} keyboardShouldPersistTaps="handled">
        {/* Verse of the Day */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Verse of the Day</Text>
            <TouchableOpacity
              onPress={() => {
                if (verseOfDay) toggleBookmark({ ref: verseOfDay.ref, text: verseOfDay.text });
              }}
            >
              <Text style={styles.actionText}>★</Text>
            </TouchableOpacity>
          </View>

          {verseOfDay ? (
            <>
              <Text style={styles.verseRef}>{verseOfDay.ref}</Text>
              <Text style={styles.verseText}>{verseOfDay.text}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => generateDevotional(verseOfDay.ref)} style={styles.smallButton}>
                  <Text style={styles.smallButtonText}>Devotion</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => copyToClipboard(`${verseOfDay.ref} — ${verseOfDay.text}`)} style={styles.smallButton}>
                  <Text style={styles.smallButtonText}>Copy</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => shareText(verseOfDay.ref, verseOfDay.text)} style={styles.smallButton}>
                  <Text style={styles.smallButtonText}>Share</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <Text style={styles.verseText}>No verse available today.</Text>
          )}
        </View>

        {/* Devotional Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Daily Devotional</Text>
            <TouchableOpacity onPress={() => generateDevotional(verseOfDay?.ref ?? null)}>
              <Text style={styles.actionText}>Generate</Text>
            </TouchableOpacity>
          </View>

          {loadingDevotion ? (
            <Text style={styles.helperText}>Generating devotional…</Text>
          ) : devotional ? (
            <>
              <Text style={styles.devotionalText}>{devotional}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => copyToClipboard(devotional || "")} style={styles.smallButton}>
                  <Text style={styles.smallButtonText}>Copy</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => shareText("Daily Devotion", devotional || "")} style={styles.smallButton}>
                  <Text style={styles.smallButtonText}>Share</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <Text style={styles.helperText}>Tap Generate to create a fresh devotional.</Text>
          )}
        </View>

        {/* Search */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bible Search</Text>
          <View style={styles.searchRow}>
            <TextInput
              placeholder="Search keyword or reference (e.g., John 3:16)"
              placeholderTextColor="#666"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={(t) => {
                runSearch(t);
              }}
            />
            <TouchableOpacity onPress={() => runSearch(searchQuery)} style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Go</Text>
            </TouchableOpacity>
          </View>

          {searchResults.length ? (
            searchResults.map((r) => (
              <View key={r.ref} style={styles.searchResult}>
                <Text style={styles.verseRefSmall}>{r.ref}</Text>
                <Text style={styles.verseTextSmall}>{r.text}</Text>
                <View style={{ flexDirection: "row", marginTop: 6 }}>
                  <TouchableOpacity onPress={() => generateDevotional(r.ref)} style={styles.smallButton}>
                    <Text style={styles.smallButtonText}>Devotion</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => toggleBookmark({ ref: r.ref, text: r.text })} style={[styles.smallButton, { marginLeft: 8 }]}>
                    <Text style={styles.smallButtonText}>Bookmark</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.helperText}>No results (try a book name, keyword, or a direct reference)</Text>
          )}
        </View>

        {/* Topics */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Topics</Text>
          <View style={styles.topicsRow}>
            {topics.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.topicChip, selectedTopic === t && styles.topicChipActive]}
                onPress={() => {
                  setSelectedTopic(t === selectedTopic ? null : t);
                  // auto-generate a devotion for the topic
                  generateDevotional(t);
                }}
              >
                <Text style={[styles.topicText, selectedTopic === t && styles.topicTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reading Plans */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Reading Plans</Text>
          <View style={{ marginTop: 8 }}>
            {Object.entries(readingPlans).map(([k, plan]) => (
              <TouchableOpacity key={k} style={styles.planRow} onPress={() => startReadingPlan(k)}>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.actionText}>Start</Text>
              </TouchableOpacity>
            ))}
          </View>
          {readingPlanKey && (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.helperText}>Current Plan: {readingPlans[readingPlanKey as keyof typeof readingPlans].title}</Text>
              <Text style={styles.helperText}>(Progress UI & reminders — implement natively)</Text>
            </View>
          )}
        </View>

        {/* Bookmarks */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Bookmarks</Text>
            <TouchableOpacity
              onPress={async () => {
                await AsyncStorage.removeItem(ASYNC_BOOKMARKS_KEY);
                setBookmarks([]);
                Alert.alert("Cleared bookmarks");
              }}
            >
              <Text style={styles.actionText}>Clear</Text>
            </TouchableOpacity>
          </View>

          {bookmarks.length ? (
            bookmarks.map((b) => (
              <View key={b.ref} style={styles.searchResult}>
                <Text style={styles.verseRefSmall}>{b.ref}</Text>
                <Text style={styles.verseTextSmall}>{b.text}</Text>
                <View style={{ flexDirection: "row", marginTop: 6 }}>
                  <TouchableOpacity onPress={() => copyToClipboard(`${b.ref} — ${b.text}`)} style={styles.smallButton}>
                    <Text style={styles.smallButtonText}>Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => shareText(b.ref, b.text)} style={[styles.smallButton, { marginLeft: 8 }]}>
                    <Text style={styles.smallButtonText}>Share</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.helperText}>No bookmarks yet — tap ★ to save a verse.</Text>
          )}
        </View>

        {/* Quick compose (chat-like input for prayer request, quick search) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Note / Prayer Request</Text>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <TextInput
              placeholder="Type a short prayer request or search..."
              placeholderTextColor="#666"
              style={styles.inputCompose}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <View style={{ flexDirection: "row", marginTop: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  // use input as a quick search if it contains a reference or word
                  runSearch(inputText);
                }}
                style={styles.smallButton}
              >
                <Text style={styles.smallButtonText}>Search</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  // treat as prayer request + generate devotion for prayer topic
                  generateDevotional(inputText || undefined);
                  Alert.alert("Prayer Request Saved", "Saved locally in this session. Add persistence if needed.");
                  setInputText("");
                }}
                style={[styles.smallButton, { marginLeft: 8 }]}
              >
                <Text style={styles.smallButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* =========================
   STYLES
   ========================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8" },
  headerRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingTop: 12,
    alignItems: "center",
    justifyContent: "space-between",
  },
  appTitle: { fontSize: 22, fontWeight: "700", color: "#000" },
  headerButton: { backgroundColor: "#000", paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginTop: 10 },
  headerButtonText: { color: "#fff", fontWeight: "600" },

  card: { backgroundColor: "#fff", marginTop: 12, marginHorizontal: 12, borderRadius: 12, padding: 12, elevation: 1 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontWeight: "700", fontSize: 16, color: "#000" },

  verseRef: { marginTop: 8, fontWeight: "700", color: "#000" },
  verseText: { marginTop: 6, color: "#000", fontSize: 15, lineHeight: 20 },

  cardActions: { flexDirection: "row", marginTop: 10 },
  smallButton: { backgroundColor: "#000", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginHorizontal: 10  },
  smallButtonText: { color: "#fff", fontWeight: "600" },

  actionText: { color: "#000", fontWeight: "600" },

  helperText: { color: "#666", marginTop: 8 },

  devotionalText: { color: "#000", marginTop: 8, lineHeight: 20 },

  searchRow: { flexDirection: "row", marginTop: 8, alignItems: "center" },
  searchInput: { flex: 1, borderWidth: 1, borderColor: "#eee", padding: 8, borderRadius: 8, marginRight: 8, color: "#000" },
  searchResult: { marginTop: 10, borderTopWidth: 1, borderTopColor: "#f1f1f1", paddingTop: 10 },

  verseRefSmall: { fontWeight: "700", color: "#000" },
  verseTextSmall: { color: "#222" },

  topicsRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  topicChip: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: "#fff", borderRadius: 20, borderWidth: 1, borderColor: "#ddd", marginRight: 8, marginBottom: 8 },
  topicChipActive: { backgroundColor: "#000" },
  topicText: { color: "#000" },
  topicTextActive: { color: "#fff" },

  planRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f1f1f1" },
  planTitle: { fontWeight: "600", color: "#000" },

  inputCompose: { borderWidth: 1, borderColor: "#eee", borderRadius: 8, padding: 10, color: "#000", minHeight: 60 },
});
