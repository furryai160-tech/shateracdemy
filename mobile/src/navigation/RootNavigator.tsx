import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import {
  Home,
  BookOpen,
  Users,
  MessageSquare,
  User,
  Search,
  Bell,
  PlayCircle,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  Moon,
  Sun,
  LogOut,
  Wallet,
} from 'lucide-react-native';

type TabType = 'home' | 'courses' | 'teachers' | 'community' | 'profile';

export const RootNavigator: React.FC = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const renderHome = () => (
    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      {/* Header Greeting */}
      <View style={[styles.headerCard, { backgroundColor: isDark ? '#1E1B4B' : '#4F46E5' }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerGreeting}>أهلاً بك في شاطر أكاديمي 👋</Text>
            <Text style={styles.headerSubtitle}>منصتك التعليمية الأقوى للتفوق في مصر 🇪🇬</Text>
          </View>
          <TouchableOpacity
            style={[styles.themeBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={toggleTheme}
          >
            {isDark ? <Sun size={20} color="#FBBF24" /> : <Moon size={20} color="#FFFFFF" />}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBar, { backgroundColor: isDark ? '#151C2E' : '#FFFFFF' }]}>
          <Search size={20} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="ابحث عن كورسات، مدرسين، أو مواد..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Quick Action Badges */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>المراحل الدراسية</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gradesScroll}>
          {['الثانوية العامة', 'الصف الثاني الثانوي', 'الصف الأول الثانوي', 'المرحلة الإعدادية', 'غات ولغات'].map(
            (grade, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.gradeBadge,
                  {
                    backgroundColor: idx === 0 ? theme.primary : isDark ? '#1E293B' : '#FFFFFF',
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.gradeText,
                    { color: idx === 0 ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {grade}
                </Text>
              </TouchableOpacity>
            )
          )}
        </ScrollView>
      </View>

      {/* Featured Courses */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>أحدث الكورسات والمحاضرات</Text>
          <TouchableOpacity onPress={() => setCurrentTab('courses')}>
            <Text style={{ color: theme.primary, fontWeight: 'bold' }}>عرض الكل</Text>
          </TouchableOpacity>
        </View>

        {[
          {
            title: 'كورس مراجعة الفيزياء للثانوية العامة',
            teacher: 'أ/ محمد عبدالمعبود',
            price: '150 ج.م',
            lessons: '12 محاضرة',
          },
          {
            title: 'العبقري في الرياضيات التطبيقية',
            teacher: 'أ/ أحمد فتحي',
            price: '120 ج.م',
            lessons: '8 محاضرات',
          },
          {
            title: 'شرح شامل لمنهج الكيمياء العضوية',
            teacher: 'د/ خالد صقر',
            price: '180 ج.م',
            lessons: '15 محاضرة',
          },
        ].map((course, idx) => (
          <View
            key={idx}
            style={[
              styles.courseCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={[styles.courseIconBox, { backgroundColor: theme.primary + '15' }]}>
              <PlayCircle size={28} color={theme.primary} />
            </View>
            <View style={styles.courseDetails}>
              <Text style={[styles.courseTitle, { color: theme.text }]}>{course.title}</Text>
              <Text style={[styles.courseTeacher, { color: theme.textMuted }]}>
                {course.teacher} • {course.lessons}
              </Text>
              <View style={styles.courseFooter}>
                <Text style={[styles.coursePrice, { color: theme.primary }]}>{course.price}</Text>
                <TouchableOpacity
                  style={[styles.enrollBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.enrollBtnText}>اشترك الآن</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderCourses = () => (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.paddingContainer}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>📚 الكورسات والمحاضرات</Text>
        <Text style={[styles.pageSubtitle, { color: theme.textMuted }]}>
          استكشف أقوى المناهج التعليمية مع نخبة من أفضل المدرسين
        </Text>

        {[
          { title: 'الرياضيات البحتة والتفاضل', teacher: 'أ/ ياسين السعيد', count: '14 درس' },
          { title: 'اللغة العربية والبلاغة والنصوص', teacher: 'أ/ فتحي موسى', count: '20 درس' },
          { title: 'الأحياء والجيولوجيا للثانوية', teacher: 'د/ مصطفى سامي', count: '16 درس' },
        ].map((c, i) => (
          <View
            key={i}
            style={[styles.courseCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={[styles.courseIconBox, { backgroundColor: theme.primary + '15' }]}>
              <BookOpen size={28} color={theme.primary} />
            </View>
            <View style={styles.courseDetails}>
              <Text style={[styles.courseTitle, { color: theme.text }]}>{c.title}</Text>
              <Text style={[styles.courseTeacher, { color: theme.textMuted }]}>
                {c.teacher} • {c.count}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderCommunity = () => (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.paddingContainer}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>💬 مجتمع الطلاب والأسئلة</Text>
        <Text style={[styles.pageSubtitle, { color: theme.textMuted }]}>
          اطرح أسئلتك، شارك إجاباتك، وتنافس في لوحة الشرف
        </Text>

        {[
          {
            q: 'مسألة تفاضل وتكامل صعبة في درس المعدلات الزمنية المرتبطة؟',
            author: 'أحمد محمود',
            answers: '5 إجابات',
            tag: 'رياضيات',
          },
          {
            q: 'ما هو الفرق الدقيق بين الاستعارة التصريحية والمكنية في البلاغة؟',
            author: 'سارة خالد',
            answers: '8 إجابات',
            tag: 'لغة عربية',
          },
        ].map((item, i) => (
          <View
            key={i}
            style={[styles.forumCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={styles.forumHeader}>
              <Text style={[styles.tagBadge, { backgroundColor: theme.primary + '20', color: theme.primary }]}>
                {item.tag}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>{item.answers}</Text>
            </View>
            <Text style={[styles.forumQuestion, { color: theme.text }]}>{item.q}</Text>
            <Text style={[styles.forumAuthor, { color: theme.textMuted }]}>سؤال بواسطة: {item.author}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderProfile = () => (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.paddingContainer}>
        <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.avatarBox, { backgroundColor: theme.primary }]}>
            <User size={36} color="#FFFFFF" />
          </View>
          <Text style={[styles.profileName, { color: theme.text }]}>طالب شاطر أكاديمي</Text>
          <Text style={[styles.profilePhone, { color: theme.textMuted }]}>01228495250</Text>

          <View style={styles.profileStatsRow}>
            <View style={styles.profileStat}>
              <Text style={[styles.statValue, { color: theme.primary }]}>3</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>الكورسات</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={[styles.statValue, { color: theme.primary }]}>85%</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>نسبة الإنجاز</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={[styles.statValue, { color: theme.primary }]}>250</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>نقاط التفاعل</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={toggleTheme}
        >
          <Text style={[styles.menuText, { color: theme.text }]}>
            {isDark ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}
        >
          <Text style={[styles.menuText, { color: '#DC2626' }]}>تسجيل الخروج</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Main Content View */}
      <View style={styles.content}>
        {currentTab === 'home' && renderHome()}
        {currentTab === 'courses' && renderCourses()}
        {currentTab === 'teachers' && renderCourses()}
        {currentTab === 'community' && renderCommunity()}
        {currentTab === 'profile' && renderProfile()}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={[styles.bottomBar, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setCurrentTab('home')}
        >
          <Home size={22} color={currentTab === 'home' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabLabel, { color: currentTab === 'home' ? theme.primary : theme.textMuted }]}>
            الرئيسية
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setCurrentTab('courses')}
        >
          <BookOpen size={22} color={currentTab === 'courses' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabLabel, { color: currentTab === 'courses' ? theme.primary : theme.textMuted }]}>
            كورساتي
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setCurrentTab('community')}
        >
          <MessageSquare size={22} color={currentTab === 'community' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabLabel, { color: currentTab === 'community' ? theme.primary : theme.textMuted }]}>
            المجتمع
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setCurrentTab('profile')}
        >
          <User size={22} color={currentTab === 'profile' ? theme.primary : theme.textMuted} />
          <Text style={[styles.tabLabel, { color: currentTab === 'profile' ? theme.primary : theme.textMuted }]}>
            حسابي
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  paddingContainer: {
    padding: 16,
  },
  headerCard: {
    paddingTop: Platform.OS === 'ios' ? 48 : 32,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerGreeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#E0E7FF',
    marginTop: 4,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginHorizontal: 10,
    textAlign: 'right',
  },
  sectionContainer: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'right',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 10,
  },
  pageSubtitle: {
    fontSize: 13,
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 16,
  },
  gradesScroll: {
    flexDirection: 'row',
  },
  gradeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  gradeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  courseCard: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  courseIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  courseDetails: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  courseTeacher: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  coursePrice: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  enrollBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  enrollBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  forumCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  forumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tagBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  forumQuestion: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    lineHeight: 20,
  },
  forumAuthor: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'right',
  },
  profileCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  profilePhone: {
    fontSize: 13,
    marginTop: 4,
  },
  profileStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 16,
  },
  profileStat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  menuItem: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'center',
  },
  menuText: {
    fontSize: 15,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
});
