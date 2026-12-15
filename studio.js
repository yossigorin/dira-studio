// Dira Studio by Dira Deals: listing-first app (accounts + listings saved in Supabase).
import { createClient } from './vendor/supabase.min.js';

const CFG = {
  url: 'https://onvjkrdalprfjamoezsd.supabase.co',
  key: 'sb_publishable__wihyTVOKR6ceg9bxLrj_w_88I8kUB0', // publishable key: safe in the browser, the database rules protect the data
  site: 'https://diradeals.com',
  google: true,
  email: /[?&]email\b/.test(location.search), // email sign-in hidden (Supabase's built-in sender is limited); add ?email to the address to use it
  ai: '/.netlify/functions/read-listing',
  maker: 'maker.html'
};
const FAKE = new URLSearchParams(location.search).has('fake');

/* ---------- words ---------- */
const W = {
  en: {
    by: 'by DIRA DEALS', signup_h: 'Put your listings where local buyers look.', signup_p: 'Free for agents. Buyers contact you directly, and every listing becomes a post in your brand.',
    founding: 'Founding agents get Pro free', google: 'Continue with Google', email: 'Continue with email', emailPh: 'Your email', sendLink: 'Send sign-in link',
    nopw: 'No password needed. We send you a sign-in link.', gnote: 'No password needed. Use the Google account on your phone.', tooMany: 'Too many tries. Wait a few minutes, then try again.', badCode: 'That code didn\'t work. Check it or send a new one.', terms: 'By continuing you agree to the Terms and Privacy policy.',
    sent_h: 'Check your email', sent_p: 'We sent a sign-in link to {e}. Open it on this phone to continue.', codePh: '6-digit code', useCode: 'Got a code instead? Enter it here.', verify: 'Sign in', resend: 'Send again', otherEmail: 'Use a different email',
    step: 'Step 2 of 2', det_h: 'Your details', det_p: 'These appear on your listings and your page.', prev: 'How buyers see you', prevsub: 'On every listing and on your page.',
    addPhoto: 'Add your photo', changePhoto: 'Change photo', name: 'Full name', phone: 'Direct phone', phoneHelp: 'Buyers call this number. It shows on every listing.',
    office: 'Office', optional: 'optional', lic: 'License number', licHelp: 'Add it to get the Verified badge. We check it with the Ministry of Justice broker registry.',
    addr: 'Your page address', available: 'Available', taken: 'Taken. Try another.', badSlug: 'Use 3 to 30 letters, numbers or dashes.', create: 'Create my page', save: 'Save',
    needName: 'Add your name.', needPhone: 'Add a phone number buyers can call.',
    tabs: ['Listings', 'Posts', 'Profile'],
    my_h: 'My listings', my_p: 'Your listings on Dira Deals appear here.', add: 'Add a listing', week: 'This week on Dira Deals', views: 'Views', calls: 'Calls', wa: 'WhatsApp',
    nListings: n => n === 1 ? '1 listing' : n + ' listings', allAreas: 'All areas', newest: 'Newest first', oldest: 'Oldest first', priceHi: 'Highest price', priceLo: 'Lowest price',
    all: 'All', forSale: 'For sale', forRent: 'For rent', sold: 'Sold', rented: 'Rented', published: 'Published', draft: 'Draft',
    makePost: 'Make a post', makeSold: 'Make a Sold post', more: 'More options', vc: (v, c) => (v === 1 ? '1 view' : v + ' views') + ' · ' + (c === 1 ? '1 call' : c + ' calls'),
    drafts: n => n === 1 ? '1 draft waiting' : n + ' drafts waiting', cont: 'Continue', draftsH: 'Drafts', none_h: 'No listings yet', none_p: 'Add your first listing and it goes live on Dira Deals right away.',
    pasteMany: 'Paste several listings at once', pasteManyP: 'Coming in the next update.',
    added: d => 'Added ' + d, today: 'today', yesterday: 'yesterday', daysAgo: n => n + ' days ago', weeksAgo: n => n === 1 ? '1 week ago' : n + ' weeks ago', monthsAgo: n => n === 1 ? '1 month ago' : n + ' months ago',
    rooms: 'rooms', room1: 'room', sqm: 'm²', floor: 'Floor', ground: 'Ground floor', month: '/ month',
    add_h: 'Add a listing', edit_h: 'Edit listing', ai_h: 'Add it with AI', aiPh: 'Beautiful 4-room garden apartment in RBS A, Nachal Dolev 21…',
    aiHelp: 'Paste a link or your listing text from Yad2, a WhatsApp group or Facebook. You can also record it or add a screenshot.',
    record: 'Record', stop: 'Stop', listening: 'Listening… just describe the property', shot: 'Screenshot', fill: 'Fill in the details', reading: 'Reading your listing…', orForm: 'Or fill in the form yourself below.',
    filled: 'Filled in from your text. Check the details before you publish.', aiFail: 'We couldn\'t read that. Try pasting the text, or fill in the form.', aiBlocked: 'That site blocks reading links. Paste the text or add a screenshot.',
    dup: (a, r, p, d) => 'Is this the same home as ' + a + ', ' + r + ', ' + p + ', added ' + d + '?', openThat: 'Open that one', different: 'No, it\'s different',
    photos: 'Photos', photosHelp: 'The first photo is the main one on Dira Deals.', makeMain: 'Make main', uploading: 'Uploading…', addPhotos: 'Add photos',
    type: 'Type', price: 'Price', roomsL: 'Rooms', size: 'Size (m²)', floorL: 'Floor', area: 'Neighborhood', city: 'City', street: 'Street and number', streetHelp: 'Optional. Without it, buyers see the neighborhood and city.',
    features: 'Features', desc: 'Description', publish: 'Publish to Dira Deals', saveChanges: 'Save changes', publishHelp: 'Free. Your name and phone appear on the listing.',
    savedDraft: 'Saved as a draft', saving: 'Saving…', saved: 'Saved', need: 'Add these before publishing:', needPrice: 'price', needRooms: 'rooms', needArea: 'neighborhood or city', needPhotos: 'a photo',
    choose: 'Choose', ptypes: { flat: 'Apartment', garden: 'Garden apartment', penthouse: 'Penthouse', duplex: 'Duplex', cottage: 'Cottage', semi: 'Semi-detached', house: 'House' },
    feats: { sukkah_balcony: 'Sukkah balcony', safe_room: 'Safe room', storage: 'Storage room', parking: 'Parking', shabbat_elevator: 'Shabbat elevator', elevator: 'Elevator', garden: 'Garden', balcony: 'Balcony', ac: 'Air conditioning' },
    live_h: 'It\'s live on Dira Deals', live_p: 'Buyers can find it now and contact you directly.', updated_h: 'Changes saved', updated_p: 'Your listing on Dira Deals is up to date.',
    view: 'View on Dira Deals', copy: 'Copy link', copied: 'Link copied', postQ: 'Want a post for Instagram, Facebook or WhatsApp?', another: 'Add another listing', back: 'Back to my listings',
    soonSite: 'The Dira Deals website opens soon. Your listing is saved and will appear there.',
    m_edit: 'Edit listing', m_post: 'Make a post', m_postSub: 'For Instagram, Facebook or WhatsApp', m_view: 'View on Dira Deals', m_copy: 'Copy link', m_sold: 'Mark as sold', m_rented: 'Mark as rented', m_active: 'Mark as available again', m_del: 'Delete listing', cancel: 'Cancel',
    delQ: 'Delete this listing? It comes off Dira Deals and can\'t be undone.', del: 'Delete', deleted: 'Listing deleted', markedSold: 'Marked as sold', markedActive: 'Available again',
    posts_h: 'My posts', posts_p: 'Your social media posts made from your listings appear here.', posts_soon: 'Posts made from your listings will show here after the next update. For now, make posts in the card maker.', openMaker: 'Open the card maker',
    prof_h: 'Profile', prof_p: 'Your own page with all your listings. Share it in your Instagram bio and WhatsApp.', viewPage: 'View my page', share: 'Share', editDetails: 'Edit your details', lang: 'Language', signout: 'Sign out', pageSoon: 'Your page goes live with the Dira Deals website.',
    err: 'Something went wrong. Try again.', offline: 'No connection. Your changes will be saved when you\'re back online.', micNo: 'Microphone not available on this browser.'
  },
  he: {
    by: 'by DIRA DEALS', signup_h: 'הנכסים שלכם, איפה שקונים מקומיים מחפשים.', signup_p: 'בחינם לסוכנים. קונים פונים אליכם ישירות, וכל נכס הופך לפוסט במיתוג שלכם.',
    founding: 'סוכנים מייסדים מקבלים Pro בחינם', google: 'המשך עם Google', email: 'המשך עם אימייל', emailPh: 'האימייל שלכם', sendLink: 'שליחת קישור כניסה',
    nopw: 'אין צורך בסיסמה. נשלח לכם קישור כניסה.', gnote: 'אין צורך בסיסמה. היכנסו עם חשבון Google שבטלפון.', tooMany: 'יותר מדי ניסיונות. חכו כמה דקות ונסו שוב.', badCode: 'הקוד לא עבד. בדקו אותו או שלחו קוד חדש.', terms: 'בהמשך אתם מסכימים לתנאי השימוש ולמדיניות הפרטיות.',
    sent_h: 'בדקו את האימייל', sent_p: 'שלחנו קישור כניסה אל {e}. פתחו אותו בטלפון הזה כדי להמשיך.', codePh: 'קוד בן 6 ספרות', useCode: 'קיבלתם קוד? הזינו אותו כאן.', verify: 'כניסה', resend: 'שליחה שוב', otherEmail: 'אימייל אחר',
    step: 'שלב 2 מתוך 2', det_h: 'הפרטים שלכם', det_p: 'הפרטים מופיעים בנכסים שלכם ובעמוד שלכם.', prev: 'ככה קונים רואים אתכם', prevsub: 'בכל נכס ובעמוד שלכם.',
    addPhoto: 'הוספת תמונה', changePhoto: 'החלפת תמונה', name: 'שם מלא', phone: 'טלפון ישיר', phoneHelp: 'קונים מתקשרים למספר הזה. הוא מופיע בכל נכס.',
    office: 'משרד', optional: 'לא חובה', lic: 'מספר רישיון', licHelp: 'הוסיפו אותו כדי לקבל את תג המאומת. אנחנו בודקים מול פנקס המתווכים של משרד המשפטים.',
    addr: 'כתובת העמוד שלכם', available: 'פנוי', taken: 'תפוס. נסו אחר.', badSlug: '3 עד 30 אותיות באנגלית, ספרות או מקפים.', create: 'יצירת העמוד שלי', save: 'שמירה',
    needName: 'הוסיפו את השם שלכם.', needPhone: 'הוסיפו טלפון שקונים יכולים להתקשר אליו.',
    tabs: ['נכסים', 'פוסטים', 'פרופיל'],
    my_h: 'הנכסים שלי', my_p: 'הנכסים שלכם ב-Dira Deals מופיעים כאן.', add: 'הוספת נכס', week: 'השבוע ב-Dira Deals', views: 'צפיות', calls: 'שיחות', wa: 'וואטסאפ',
    nListings: n => n === 1 ? 'נכס אחד' : n + ' נכסים', allAreas: 'כל האזורים', newest: 'החדשים קודם', oldest: 'הישנים קודם', priceHi: 'המחיר הגבוה', priceLo: 'המחיר הנמוך',
    all: 'הכל', forSale: 'למכירה', forRent: 'להשכרה', sold: 'נמכר', rented: 'הושכר', published: 'פורסם', draft: 'טיוטה',
    makePost: 'יצירת פוסט', makeSold: 'יצירת פוסט נמכר', more: 'אפשרויות נוספות', vc: (v, c) => v + ' צפיות · ' + c + ' שיחות',
    drafts: n => n === 1 ? 'טיוטה אחת מחכה' : n + ' טיוטות מחכות', cont: 'המשך', draftsH: 'טיוטות', none_h: 'עדיין אין נכסים', none_p: 'הוסיפו את הנכס הראשון והוא עולה ל-Dira Deals מיד.',
    pasteMany: 'הדבקת כמה נכסים בבת אחת', pasteManyP: 'מגיע בעדכון הבא.',
    added: d => 'נוסף ' + d, today: 'היום', yesterday: 'אתמול', daysAgo: n => 'לפני ' + n + ' ימים', weeksAgo: n => n === 1 ? 'לפני שבוע' : n === 2 ? 'לפני שבועיים' : 'לפני ' + n + ' שבועות', monthsAgo: n => n === 1 ? 'לפני חודש' : 'לפני ' + n + ' חודשים',
    rooms: 'חדרים', room1: 'חדר', sqm: 'מ״ר', floor: 'קומה', ground: 'קומת קרקע', month: 'לחודש',
    add_h: 'הוספת נכס', edit_h: 'עריכת הנכס', ai_h: 'הוספה עם AI', aiPh: 'דירת גן מהממת 4 חדרים ברמב״ש א׳, נחל דולב 21…',
    aiHelp: 'הדביקו קישור או את טקסט המודעה מיד2, מקבוצת וואטסאפ או מפייסבוק. אפשר גם להקליט או להוסיף צילום מסך.',
    record: 'הקלטה', stop: 'עצירה', listening: 'מקשיבים… פשוט תארו את הנכס', shot: 'צילום מסך', fill: 'מילוי הפרטים', reading: 'קוראים את המודעה…', orForm: 'או מלאו את הטופס בעצמכם למטה.',
    filled: 'הפרטים מולאו מהטקסט שלכם. בדקו אותם לפני הפרסום.', aiFail: 'לא הצלחנו לקרוא. נסו להדביק את הטקסט, או מלאו את הטופס.', aiBlocked: 'האתר הזה חוסם קריאת קישורים. הדביקו את הטקסט או הוסיפו צילום מסך.',
    dup: (a, r, p, d) => 'האם זה אותו נכס כמו ' + a + ', ' + r + ', ' + p + ', שנוסף ' + d + '?', openThat: 'לפתיחת הנכס', different: 'לא, זה נכס אחר',
    photos: 'תמונות', photosHelp: 'התמונה הראשונה היא התמונה הראשית ב-Dira Deals.', makeMain: 'לראשית', uploading: 'מעלים…', addPhotos: 'הוספת תמונות',
    type: 'סוג', price: 'מחיר', roomsL: 'חדרים', size: 'שטח (מ״ר)', floorL: 'קומה', area: 'שכונה', city: 'עיר', street: 'רחוב ומספר', streetHelp: 'לא חובה. בלי רחוב, קונים רואים שכונה ועיר.',
    features: 'מאפיינים', desc: 'תיאור', publish: 'פרסום ב-Dira Deals', saveChanges: 'שמירת השינויים', publishHelp: 'בחינם. השם והטלפון שלכם מופיעים בנכס.',
    savedDraft: 'נשמר כטיוטה', saving: 'שומרים…', saved: 'נשמר', need: 'הוסיפו לפני הפרסום:', needPrice: 'מחיר', needRooms: 'חדרים', needArea: 'שכונה או עיר', needPhotos: 'תמונה',
    choose: 'בחירה', ptypes: { flat: 'דירה', garden: 'דירת גן', penthouse: 'פנטהאוז', duplex: 'דופלקס', cottage: 'קוטג׳', semi: 'דו־משפחתי', house: 'בית' },
    feats: { sukkah_balcony: 'מרפסת סוכה', safe_room: 'ממ״ד', storage: 'מחסן', parking: 'חניה', shabbat_elevator: 'מעלית שבת', elevator: 'מעלית', garden: 'גינה', balcony: 'מרפסת', ac: 'מיזוג' },
    live_h: 'הנכס פורסם ב-Dira Deals', live_p: 'קונים יכולים למצוא אותו עכשיו ולפנות אליכם ישירות.', updated_h: 'השינויים נשמרו', updated_p: 'הנכס שלכם ב-Dira Deals מעודכן.',
    view: 'צפייה ב-Dira Deals', copy: 'העתקת קישור', copied: 'הקישור הועתק', postQ: 'רוצים פוסט לאינסטגרם, לפייסבוק או לוואטסאפ?', another: 'הוספת נכס נוסף', back: 'חזרה לנכסים שלי',
    soonSite: 'אתר Dira Deals נפתח בקרוב. הנכס שמור ויופיע שם.',
    m_edit: 'עריכת הנכס', m_post: 'יצירת פוסט', m_postSub: 'לאינסטגרם, לפייסבוק או לוואטסאפ', m_view: 'צפייה ב-Dira Deals', m_copy: 'העתקת קישור', m_sold: 'סימון כנמכר', m_rented: 'סימון כהושכר', m_active: 'החזרה לזמין', m_del: 'מחיקת הנכס', cancel: 'ביטול',
    delQ: 'למחוק את הנכס? הוא יורד מ-Dira Deals ואי אפשר לבטל.', del: 'מחיקה', deleted: 'הנכס נמחק', markedSold: 'סומן כנמכר', markedActive: 'זמין שוב',
    posts_h: 'הפוסטים שלי', posts_p: 'הפוסטים לרשתות החברתיות שיצרתם מהנכסים שלכם מופיעים כאן.', posts_soon: 'פוסטים מהנכסים שלכם יופיעו כאן אחרי העדכון הבא. בינתיים, יוצרים פוסטים בעורך הכרטיסים.', openMaker: 'פתיחת עורך הכרטיסים',
    prof_h: 'פרופיל', prof_p: 'עמוד משלכם עם כל הנכסים. שתפו אותו בביו באינסטגרם ובוואטסאפ.', viewPage: 'צפייה בעמוד שלי', share: 'שיתוף', editDetails: 'עריכת הפרטים', lang: 'שפה', signout: 'יציאה', pageSoon: 'העמוד שלכם עולה יחד עם אתר Dira Deals.',
    err: 'משהו השתבש. נסו שוב.', offline: 'אין חיבור. השינויים יישמרו כשתחזרו לרשת.', micNo: 'המיקרופון לא זמין בדפדפן הזה.'
  }
};
const FEAT_KEYS = ['sukkah_balcony', 'safe_room', 'storage', 'parking', 'shabbat_elevator', 'elevator', 'garden', 'balcony', 'ac'];
const PTYPE_KEYS = ['flat', 'garden', 'penthouse', 'duplex', 'cottage', 'semi', 'house'];

/* ---------- state ---------- */
const S = {
  lang: (() => { try { const v = localStorage.getItem('ds-lang'); if (v === 'en' || v === 'he') return v; } catch {} return (navigator.language || '').toLowerCase().startsWith('he') ? 'he' : 'en'; })(),
  session: null, me: null, cities: [], hoods: [], listings: [], events: [], loaded: false,
  filter: { deal: 'all', area: 'all', sort: 'new' }, form: null, sent: null
};
const t = () => W[S.lang];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);

/* ---------- icons ---------- */
const I = (p, w = 20, extra = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
const IC = {
  plus: I('<path d="M12 5v14M5 12h14"/>', 20, 'stroke-width="2.4"'), back: I('<path d="M15 18l-6-6 6-6"/>', 22, 'class="flip"'), dots: `<svg width="20" height="20" viewBox="0 0 24 24" fill="#57534E" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  post: I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15h8M8 11h5"/>', 16), home: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', 22), posts: I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15h8M8 11h5"/>', 22),
  user: I('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>', 22), spark: I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>', 18),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 17), img: I('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>', 17),
  check: I('<path d="m5 12 5 5 9-10"/>', 16), edit: I('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 18),
  link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 18), trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>', 14, 'stroke-width="2.6"'), mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'), cam: I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 24),
  share: I('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"/>', 18), chev: I('<path d="m6 9 6 6 6-6"/>', 14, 'stroke-width="2.4"'), big: I('<path d="m5 12 5 5 9-10"/>', 30, 'stroke-width="2.6"')
};
const LOGO = `<svg width="22" height="27" viewBox="18 10 90 110" aria-hidden="true" style="display:block;flex:none"><path fill-rule="evenodd" fill="#0A6CD6" d="M20 12H60A46 46 0 0 1 60 104H38L20 118ZM40 34H58A24 24 0 0 1 58 82H40Z"/></svg>`;
const GOOGLE_G = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/><path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/></svg>`;

/* ---------- data layer ---------- */
const sb = FAKE ? null : createClient(CFG.url, CFG.key, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });

const real = {
  async session() { const { data } = await sb.auth.getSession(); return data.session; },
  onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => cb(s)); },
  async sendLink(email) { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; },
  async verifyCode(email, token) { const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' }); if (error) throw error; },
  async google() { const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); if (error) throw error; },
  async signOut() { await sb.auth.signOut(); },
  async me(uid) { const { data, error } = await sb.from('agents').select('id,slug,name,phone,whatsapp,office,license_no,headshot_url,plan,plan_until,verified').eq('id', uid).single(); if (error) throw error; return data; },
  async updateMe(uid, f) { const { error } = await sb.from('agents').update(f).eq('id', uid); if (error) throw error; },
  async slugAvailable(s) { const { data, error } = await sb.rpc('slug_available', { s }); if (error) throw error; return data; },
  async claimSlug(s) { const { data, error } = await sb.rpc('claim_slug', { s }); if (error) throw error; return data; },
  async places() { const [c, n] = await Promise.all([sb.from('cities').select('id,slug,name_en,name_he,sort').order('sort'), sb.from('neighborhoods').select('id,city_id,slug,name_en,name_he,sort').order('sort')]); if (c.error || n.error) throw c.error || n.error; return { cities: c.data, hoods: n.data }; },
  async listings(uid) { const { data, error } = await sb.from('listings').select('*').eq('agent_id', uid).order('updated_at', { ascending: false }); if (error) throw error; return data; },
  async events(ids) { if (!ids.length) return []; const { data, error } = await sb.from('listing_events').select('listing_id,kind,created_at').in('listing_id', ids).limit(20000); if (error) return []; return data; },
  async insert(row) { const { data, error } = await sb.from('listings').insert(row).select('*').single(); if (error) throw error; return data; },
  async update(id, f) { const { data, error } = await sb.from('listings').update(f).eq('id', id).select('*').single(); if (error) throw error; return data; },
  async remove(id) { const { error } = await sb.from('listings').delete().eq('id', id); if (error) throw error; },
  async upload(path, blob) { const { error } = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }); if (error) throw error; return sb.storage.from('photos').getPublicUrl(path).data.publicUrl; },
  async unload(paths) { if (paths.length) await sb.storage.from('photos').remove(paths); },
  async token() { const s = await this.session(); return s?.access_token || ''; }
};

// In-memory stand-in for tests and demos (?fake). Same shape as the real layer.
const fake = (() => {
  const K = 'ds-fake'; let D; try { D = JSON.parse(localStorage.getItem(K)); } catch {}
  D = D || { user: null, agent: null, listings: [], slugs: ['taken-name'] };
  const persist = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch {} };
  const subs = []; const sess = () => D.user ? { user: D.user, access_token: 'fake' } : null;
  const uid = () => Array.from({ length: 8 }, () => '0123456789abcdef'[Math.random() * 16 | 0]).join('');
  return {
    async session() { return sess(); }, onAuth(cb) { subs.push(cb); },
    async sendLink(email) { D.pending = email; persist(); },
    async verifyCode(email, token) { if (token !== '123456') throw new Error('bad code'); D.user = { id: 'u-' + uid(), email }; D.agent = { id: D.user.id, slug: uid(), name: null, phone: null, office: null, license_no: null, headshot_url: null, plan: 'free', verified: false }; persist(); subs.forEach(f => f(sess())); },
    async google() { throw new Error('off'); }, async signOut() { D.user = null; persist(); subs.forEach(f => f(null)); },
    async me() { return { ...D.agent }; }, async updateMe(_u, f) { Object.assign(D.agent, f); persist(); },
    async slugAvailable(s) { return /^[a-z0-9]([a-z0-9-]{1,28})[a-z0-9]$/.test(s) && !D.slugs.includes(s); }, async claimSlug(s) { if (!(await this.slugAvailable(s))) throw new Error('taken'); D.agent.slug = s; persist(); return s; },
    async places() { return { cities: [{ id: 1, slug: 'beit-shemesh', name_en: 'Beit Shemesh', name_he: 'בית שמש', sort: 1 }, { id: 2, slug: 'jerusalem', name_en: 'Jerusalem', name_he: 'ירושלים', sort: 2 }], hoods: [{ id: 1, city_id: 1, slug: 'rbs-a', name_en: 'RBS A', name_he: 'רמב״ש א׳', sort: 1 }, { id: 2, city_id: 1, slug: 'rbs-b', name_en: 'RBS B', name_he: 'רמב״ש ב׳', sort: 2 }, { id: 3, city_id: 2, slug: 'baka', name_en: 'Baka', name_he: 'בקעה', sort: 1 }] }; },
    async listings() { return D.listings.map(x => ({ ...x })).sort((a, b) => b.updated_at.localeCompare(a.updated_at)); },
    async events(ids) { return ids.flatMap((id, i) => Array.from({ length: (i + 1) * 3 }, (_, k) => ({ listing_id: id, kind: k % 3 ? 'view' : 'phone_tap', created_at: new Date(Date.now() - k * 36e5).toISOString() }))); },
    async insert(row) { const now = new Date().toISOString(); const x = { id: 'l-' + uid(), slug: uid(), status: 'active', publish: true, photos: [], features: [], created_at: now, updated_at: now, published_at: row.is_draft ? null : now, ...row }; D.listings.push(x); persist(); return { ...x }; },
    async update(id, f) { const x = D.listings.find(l => l.id === id); if (x.is_draft && f.is_draft === false) x.published_at = new Date().toISOString(); Object.assign(x, f, { updated_at: new Date().toISOString() }); persist(); return { ...x }; },
    async remove(id) { D.listings = D.listings.filter(l => l.id !== id); persist(); },
    async upload(_p, blob) { return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); }, async unload() {},
    async token() { return 'fake'; }
  };
})();
const db = FAKE ? fake : real;

async function ai(body) {
  if (FAKE && window.__aiFake) return window.__aiFake(body);
  const r = await fetch(CFG.ai, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (await db.token()) }, body: JSON.stringify({ ...body, lang: S.lang }) });
  const j = await r.json().catch(() => ({ error: 'fail' }));
  if (!r.ok || j.error) throw Object.assign(new Error(j.error || 'fail'), { code: j.error });
  return j;
}

/* ---------- helpers ---------- */
const fmtPrice = (x) => { if (x.price == null) return ''; const n = '₪' + Number(x.price).toLocaleString('en-US'); return x.deal === 'rent' ? n + ' ' + t().month : n; };
const hoodOf = x => S.hoods.find(h => h.id === x.neighborhood_id); const cityOf = x => S.cities.find(c => c.id === x.city_id) || S.cities.find(c => c.id === hoodOf(x)?.city_id);
const pn = p => p ? (S.lang === 'he' && p.name_he) || p.name_en : '';
const hoodName = x => pn(hoodOf(x)) || x.neighborhood_text || ''; const cityName = x => pn(cityOf(x)) || x.city_text || '';
const addrLine = x => x.street || [hoodName(x), cityName(x)].filter(Boolean).join(', ') || '—';
const roomsTxt = r => r == null ? '' : (r === 1 ? '1 ' + t().room1 : r + ' ' + t().rooms);
const metaLine = x => [roomsTxt(x.rooms), x.size_sqm ? x.size_sqm + ' ' + t().sqm : '', x.street ? hoodName(x) : ''].filter(Boolean).join(' · ');
function ago(iso) {
  if (!iso) return ''; const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5), w = t();
  if (d <= 0) return w.today; if (d === 1) return w.yesterday; if (d < 7) return w.daysAgo(d); if (d < 30) return w.weeksAgo(Math.floor(d / 7)); return w.monthsAgo(Math.floor(d / 30));
}
const listingUrl = x => `${CFG.site}/${S.lang}/listing/${x.slug}`;
const pageUrl = () => `${CFG.site}/${S.me?.slug || ''}`;
function toast(msg, ms = 2600) { const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
async function copy(txt) { try { await navigator.clipboard.writeText(txt); } catch { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast(t().copied); }
const isDone = me => !!(me && me.name && me.phone);
function go(h) { if (location.hash === h) render(); else location.hash = h; }

async function resize(file, max = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
  } finally { URL.revokeObjectURL(url); }
}
const toDataUrl = blob => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
const pathOf = url => { const m = /\/object\/public\/photos\/(.+)$/.exec(url || ''); return m ? decodeURIComponent(m[1]) : null; };
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/* ---------- shell ---------- */
const header = () => `<header class="top"><div class="row"><a class="wm" href="#/listings" aria-label="Dira Studio">${LOGO}<span class="st">Dira Studio<span class="by">${t().by}</span></span></a><a class="ava" href="#/profile" aria-label="${esc(t().tabs[2])}">${S.me?.headshot_url ? `<img src="${esc(S.me.headshot_url)}" alt="">` : IC.user}</a></div></header>`;
const backHeader = (title, to = '#/listings') => `<header class="top"><div class="row back"><a class="iconbtn" href="${to}" aria-label="Back">${IC.back}</a><h1>${esc(title)}</h1></div></header>`;
function nav(i) { const w = t(), it = [['#/listings', IC.home], ['#/posts', IC.posts], ['#/profile', IC.user]]; return `<nav class="nav"><div class="in">${it.map(([h, ic], k) => `<a href="${h}" ${k === i ? 'aria-current="page"' : ''}>${ic}${esc(w.tabs[k])}</a>`).join('')}</div></nav>`; }
const tag = (cls, txt) => `<span class="tag ${cls}"><span><i></i>${esc(txt)}</span></span>`;

/* ---------- screens ---------- */
function vSignup() {
  const w = t();
  if (S.sent) return `<main style="padding:72px 24px 40px;gap:18px"><div class="ptitle center"><h1>${esc(w.sent_h)}</h1><p>${esc(w.sent_p.replace('{e}', S.sent))}</p></div>
  <form data-form="code" class="fld" style="margin-top:12px"><label class="help" for="code">${esc(w.useCode)}</label><input class="inp" id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="${esc(w.codePh)}" dir="ltr"><button class="btn pri big full" type="submit">${esc(w.verify)}</button></form>
  <div class="center" style="display:flex;justify-content:center;gap:12px"><button class="link" data-a="resend">${esc(w.resend)}</button><button class="link" data-a="other-email">${esc(w.otherEmail)}</button></div></main>`;
  return `<main style="padding:28px 24px 28px;gap:0">
  <div style="display:flex;justify-content:center"><span class="wm" style="flex:none;font-size:19px">${LOGO}<span class="st">Dira Studio<span class="by">${w.by}</span></span></span></div>
  <div class="empty-ill" aria-hidden="true" style="margin-top:36px;height:210px"><div class="ghostcard" style="top:24px;left:calc(50% - 155px);transform:rotate(-8deg);opacity:.7"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:24px;left:calc(50% + 5px);transform:rotate(8deg);opacity:.7"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:0;left:calc(50% - 75px);z-index:2"><div class="p" style="background:#DCE9F9"></div><div class="l" style="width:45%;background:#0A6CD6;opacity:.5"></div><div class="l" style="width:75%"></div><div class="l" style="width:55%"></div></div></div>
  <div class="ptitle center" style="margin-top:24px;gap:10px"><h1>${esc(w.signup_h)}</h1><p style="font-size:16px">${esc(w.signup_p)}</p><span style="align-self:center;display:inline-flex;align-items:center;gap:6px;margin-top:4px;font-size:13px;font-weight:600;color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 12px">${esc(w.founding)}<span style="font-size:11px;font-weight:600;color:#fff;background:var(--blue);border-radius:999px;padding:2px 8px;letter-spacing:.04em">PRO</span></span></div>
  <form data-form="email" style="display:flex;flex-direction:column;gap:12px;margin-top:auto;padding-top:28px">
  ${CFG.google ? `<button type="button" class="btn ghost big" data-a="google" style="border-color:#D6D2CC">${GOOGLE_G}${esc(w.google)}</button>` : ''}
  ${CFG.email || !CFG.google ? `<input class="inp" type="email" name="email" autocomplete="email" required placeholder="${esc(w.emailPh)}" dir="ltr" aria-label="${esc(w.emailPh)}">
  <button class="btn ${CFG.google ? 'soft' : 'pri'} big" type="submit">${IC.mail}${esc(w.sendLink)}</button>` : ''}
  <p class="help center">${esc(CFG.email || !CFG.google ? w.nopw : w.gnote)}</p><p class="small center" style="line-height:1.45">${esc(w.terms).replace(/(Terms|לתנאי השימוש)/, '<a href="terms.html" target="_blank" style="color:inherit">$1</a>').replace(/(Privacy policy|למדיניות הפרטיות)/, '<a href="privacy.html" target="_blank" style="color:inherit">$1</a>')}</p></form></main>`;
}

function vDetails(edit) {
  const w = t(), m = S.me || {};
  return `${edit ? backHeader(w.editDetails, '#/profile') : `<header class="top"><div class="row"><span style="font-size:14px;font-weight:600;color:var(--t3);flex:1">${esc(w.step)}</span><span style="display:flex;gap:6px;width:120px"><span style="flex:1;height:4px;border-radius:2px;background:var(--blue)"></span><span style="flex:1;height:4px;border-radius:2px;background:var(--blue)"></span></span></div></header>`}
  <main style="gap:18px">${edit ? '' : `<div class="ptitle"><h1>${esc(w.det_h)}</h1><p>${esc(w.det_p)}</p></div>`}
  <section style="display:flex;flex-direction:column;gap:8px"><span class="sec-h">${esc(w.prev)}</span><div class="card" style="display:flex;align-items:center;gap:12px;padding:14px"><span class="ava" style="width:52px;height:52px">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" alt="">` : IC.user}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span data-p="name" style="font-size:16px;font-weight:600;color:var(--ink)">${esc(m.name || w.name)}</span><span data-p="office" style="font-size:14px;color:var(--t3)">${esc(m.office || '')}</span><span data-p="phone" dir="ltr" style="font-size:14px;color:var(--ink);text-align:start">${esc(m.phone || '')}</span></div></div><span class="small">${esc(w.prevsub)}</span></section>
  <form data-form="details" style="display:flex;flex-direction:column;gap:18px" novalidate>
  <div style="display:flex;align-items:center;gap:14px"><span class="ava" style="width:72px;height:72px;border:1.5px dashed #A8A29E;background:#fff">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" alt="">` : IC.cam}</span><label class="btn soft" style="min-height:44px">${esc(m.headshot_url ? w.changePhoto : w.addPhoto)}<input type="file" accept="image/*" data-a="headshot" hidden></label></div>
  <label class="fld"><span class="lbl">${esc(w.name)}</span><input class="inp" name="name" value="${esc(m.name || '')}" autocomplete="name" required></label>
  <label class="fld"><span class="lbl">${esc(w.phone)}</span><input class="inp" name="phone" value="${esc(m.phone || '')}" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required><span class="help">${esc(w.phoneHelp)}</span></label>
  <label class="fld"><span class="lbl">${esc(w.office)} <span class="opt">(${esc(w.optional)})</span></span><input class="inp" name="office" value="${esc(m.office || '')}" autocomplete="organization"></label>
  <label class="fld"><span class="lbl">${esc(w.lic)} <span class="opt">(${esc(w.optional)})</span></span><input class="inp" name="license_no" value="${esc(m.license_no || '')}" inputmode="numeric" dir="ltr"><span class="help">${esc(w.licHelp)}</span></label>
  <div class="fld"><label class="lbl" for="slug">${esc(w.addr)}</label><div class="inp slug"><span style="color:var(--t4)">diradeals.com/</span><input id="slug" name="slug" value="${esc(S.form?.slug ?? suggestSlug(m))}" autocapitalize="off" autocomplete="off" spellcheck="false"><span data-slug-state></span></div></div>
  <p class="err" data-err hidden></p>
  </form></main>
  <div class="bottombar"><div class="in"><button class="btn pri big full" data-a="save-details">${esc(edit ? w.save : w.create)}</button></div></div>`;
}
function suggestSlug(m) { const s = (m.name || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 30); return /^[a-z0-9]/.test(m.slug || '') && !/^[0-9a-f]{8}$/.test(m.slug || '') ? m.slug : s; }

function counts() {
  const wk = Date.now() - 7 * 864e5, s = { v: 0, c: 0, w: 0, per: {} };
  for (const e of S.events) {
    const p = s.per[e.listing_id] ||= { v: 0, c: 0 };
    if (e.kind === 'view') p.v++; if (e.kind === 'phone_tap') p.c++;
    if (new Date(e.created_at).getTime() > wk) { if (e.kind === 'view') s.v++; else if (e.kind === 'phone_tap') s.c++; else if (e.kind === 'whatsapp_tap') s.w++; }
  }
  return s;
}
function vListings() {
  const w = t(), live = S.listings.filter(x => !x.is_draft), drafts = S.listings.filter(x => x.is_draft), f = S.filter, st = counts();
  if (!S.listings.length) return header() + `<main><div class="ptitle"><h1>${esc(w.my_h)}</h1><p>${esc(w.my_p)}</p></div>
  <section style="margin-top:28px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><div class="empty-ill" aria-hidden="true"><div class="ghostcard" style="top:22px;left:calc(50% - 150px);transform:rotate(-7deg);opacity:.6"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:22px;left:50%;transform:rotate(7deg);opacity:.6"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:0;left:calc(50% - 75px);z-index:2"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div><div class="l" style="width:55%"></div></div></div>
  <h2 style="font-size:20px;font-weight:600;color:var(--ink);margin-top:8px">${esc(w.none_h)}</h2><p style="font-size:15px;line-height:1.5;color:var(--t3);max-width:290px">${esc(w.none_p)}</p><a class="btn pri big full" href="#/add" style="margin-top:6px">${IC.plus}${esc(w.add)}</a><button class="btn soft full" style="min-height:50px" data-a="soon-batch">${esc(w.pasteMany)}</button></section></main>` + nav(0);
  const areas = [...new Set(live.map(x => x.neighborhood_id ? 'h' + x.neighborhood_id : x.city_id ? 'c' + x.city_id : null).filter(Boolean))];
  let L = live.filter(x => f.deal === 'all' ? true : f.deal === 'sold' ? x.status !== 'active' : x.status === 'active' && x.deal === f.deal);
  if (f.area !== 'all') L = L.filter(x => (x.neighborhood_id ? 'h' + x.neighborhood_id : 'c' + x.city_id) === f.area);
  const ts = x => new Date(x.published_at || x.created_at).getTime();
  L.sort({ new: (a, b) => ts(b) - ts(a), old: (a, b) => ts(a) - ts(b), hi: (a, b) => (b.price || 0) - (a.price || 0), lo: (a, b) => (a.price || 0) - (b.price || 0) }[f.sort]);
  const n = k => live.filter(x => k === 'sold' ? x.status !== 'active' : x.status === 'active' && x.deal === k).length;
  const chip = (k, label) => `<button class="chip" aria-pressed="${f.deal === k}" data-a="f-deal" data-v="${k}">${esc(label)}</button>`;
  const areaName = k => k[0] === 'h' ? pn(S.hoods.find(h => 'h' + h.id === k)) : pn(S.cities.find(c => 'c' + c.id === k));
  return header() + `<main><div class="ptitle"><h1>${esc(w.my_h)}</h1><p>${esc(w.my_p)}</p></div>
  ${drafts.length ? `<button class="banner" data-a="drafts">${tag('draft', w.draft)}<span style="flex:1;font-size:15px;font-weight:600;color:var(--ink)">${esc(w.drafts(drafts.length))}</span><span style="color:var(--blue);font-weight:600;font-size:14px">${esc(w.cont)}</span></button>` : ''}
  <a class="btn pri big" href="#/add">${IC.plus}${esc(w.add)}</a>
  <section style="display:flex;flex-direction:column;gap:8px"><h2 class="sec-h">${esc(w.week)}</h2><div class="card stats"><div><b>${st.v}</b><span>${esc(w.views)}</span></div><div><b>${st.c}</b><span>${esc(w.calls)}</span></div><div><b>${st.w}</b><span>${esc(w.wa)}</span></div></div></section>
  ${live.length ? `<div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h2 style="font-size:15px;font-weight:600;color:var(--ink)">${esc(w.nListings(L.length))}</h2><span style="display:flex;gap:4px">
  ${areas.length > 1 ? `<label class="btn sm" style="position:relative;padding:0 6px;border:0">${esc(f.area === 'all' ? w.allAreas : areaName(f.area))}${IC.chev}<select data-a="f-area" aria-label="${esc(w.allAreas)}" style="position:absolute;inset:0;opacity:0"><option value="all">${esc(w.allAreas)}</option>${areas.map(k => `<option value="${k}" ${f.area === k ? 'selected' : ''}>${esc(areaName(k))}</option>`).join('')}</select></label>` : ''}
  <label class="btn sm" style="position:relative;padding:0 6px;border:0">${esc({ new: w.newest, old: w.oldest, hi: w.priceHi, lo: w.priceLo }[f.sort])}${IC.chev}<select data-a="f-sort" aria-label="${esc(w.newest)}" style="position:absolute;inset:0;opacity:0">${[['new', w.newest], ['old', w.oldest], ['hi', w.priceHi], ['lo', w.priceLo]].map(([k, v]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label></span></div>
  <div class="chips scroll">${chip('all', w.all + ' ' + live.length)}${n('sale') ? chip('sale', w.forSale + ' ' + n('sale')) : ''}${n('rent') ? chip('rent', w.forRent + ' ' + n('rent')) : ''}${n('sold') ? chip('sold', w.sold + ' ' + n('sold')) : ''}</div></div>` : ''}
  <div style="display:flex;flex-direction:column;gap:10px">${L.map(x => rowCard(x, st.per[x.id])).join('')}</div></main>` + nav(0);
}
function rowCard(x, p) {
  const w = t(), sold = x.status !== 'active';
  return `<article class="card lrow">${x.main_photo_url || x.photos?.[0] ? `<img class="ph" src="${esc(x.main_photo_url || x.photos[0])}" alt="" loading="lazy">` : `<span class="ph" style="display:flex;align-items:center;justify-content:center;color:#A8A29E">${IC.img}</span>`}
  <div class="bd"><div style="display:flex;align-items:flex-start;gap:4px"><b class="price" style="flex:1;padding-top:2px">${esc(fmtPrice(x))}</b><button class="iconbtn" style="width:36px;height:36px;margin:-4px -2px -8px" aria-label="${esc(w.more)}" data-a="menu" data-id="${x.id}">${IC.dots}</button></div>
  <span class="addr">${esc(addrLine(x))}</span><span class="meta">${esc(metaLine(x))}</span>
  <span style="display:flex;align-items:center;gap:8px;margin-top:4px">${sold ? tag('sold', x.status === 'rented' ? w.rented : w.sold) : tag('live', w.published)}<span class="small">${esc(sold ? ago(x.sold_at) : w.added(ago(x.published_at || x.created_at)))}</span></span>
  <span class="meta" style="color:var(--t4);margin-top:2px">${esc(w.vc(p?.v || 0, p?.c || 0))}</span>
  <a class="btn ghost sm" style="align-self:flex-start;margin-top:4px" href="${CFG.maker}" data-a="post" data-id="${x.id}">${IC.post}${esc(sold ? w.makeSold : w.makePost)}</a></div></article>`;
}
function vDrafts() {
  const w = t(), D = S.listings.filter(x => x.is_draft);
  if (!D.length) { setTimeout(() => go('#/listings')); return ''; }
  return backHeader(w.draftsH) + `<main><div style="display:flex;flex-direction:column;gap:10px">${D.map(x => `<a class="card lrow" href="#/edit/${x.id}" style="color:inherit">${x.photos?.[0] ? `<img class="ph" src="${esc(x.photos[0])}" alt="">` : `<span class="ph" style="display:flex;align-items:center;justify-content:center;color:#A8A29E">${IC.img}</span>`}<div class="bd"><b class="price">${esc(fmtPrice(x) || '—')}</b><span class="addr">${esc(addrLine(x))}</span><span class="meta">${esc(metaLine(x))}</span><span style="display:flex;align-items:center;gap:8px;margin-top:4px">${tag('draft', w.draft)}<span class="small">${esc(ago(x.updated_at))}</span></span><span class="btn soft sm" style="align-self:flex-start;margin-top:4px">${esc(w.cont)}</span></div></a>`).join('')}</div></main>`;
}

/* form */
const emptyForm = () => ({ id: null, deal: 'sale', property_type: 'flat', price: '', rooms: '', size_sqm: '', floor: '', city_id: '', neighborhood_id: '', street: '', features: [], parking: 0, description: '', photos: [], is_draft: true, status: 'active', aiText: '', filled: false, dup: null, dupOk: false, missing: null, busy: '', uploading: 0 });
function formFrom(x) { return { ...emptyForm(), id: x.id, deal: x.deal, property_type: x.property_type || 'flat', price: x.price ?? '', rooms: x.rooms ?? '', size_sqm: x.size_sqm ?? '', floor: x.floor ?? '', city_id: x.city_id ?? '', neighborhood_id: x.neighborhood_id ?? '', street: x.street || '', features: (x.features || []).slice(), parking: x.parking || 0, description: (S.lang === 'he' ? x.description_he : x.description_en) || x.description || '', photos: (x.photos || []).slice(), is_draft: x.is_draft, status: x.status, dupOk: true, slug: x.slug }; }
function vForm() {
  const w = t(), F = S.form, editing = F.id && !F.is_draft;
  const hoods = S.hoods.filter(h => !F.city_id || h.city_id == F.city_id);
  const fsel = (name, opts, val) => `<select class="inp" name="${name}" data-f="${name}"><option value="">${esc(w.choose)}</option>${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const recording = F.busy === 'rec';
  return backHeader(editing ? w.edit_h : w.add_h) + `<main style="gap:18px;padding-bottom:140px">
  ${editing ? '' : `<section class="card" style="padding:16px 14px;display:flex;flex-direction:column;gap:12px"><span style="display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;color:var(--ink)"><span style="color:var(--blue);display:flex">${IC.spark}</span>${esc(w.ai_h)}</span>
  <label class="fld"><span hidden>${esc(w.ai_h)}</span><textarea class="inp" data-f="aiText" rows="4" placeholder="${esc(w.aiPh)}" style="min-height:96px">${esc(F.aiText)}</textarea><span class="help">${esc(recording ? '' : w.aiHelp)}</span></label>
  ${recording ? `<div class="rec"><i></i>${esc(w.listening)}</div>` : ''}
  <div class="grid2" style="gap:8px"><button class="btn ghost" style="min-height:44px;font-size:15px" data-a="${recording ? 'rec-stop' : 'rec'}">${IC.mic}${esc(recording ? w.stop : w.record)}</button><label class="btn ghost" style="min-height:44px;font-size:15px">${IC.img}${esc(w.shot)}<input type="file" accept="image/*" multiple data-a="shot" hidden></label></div>
  <button class="btn pri" style="min-height:44px" data-a="fill" ${F.busy ? 'disabled' : ''}>${F.busy === 'ai' ? `<span class="spin" style="width:18px;height:18px;border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>${esc(w.reading)}` : IC.spark + esc(w.fill)}</button></section>
  <p class="help center" style="margin-top:-6px">${esc(F.filled ? '' : w.orForm)}</p>`}
  ${F.filled ? `<p style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--green)">${IC.check}${esc(w.filled)}</p>` : ''}
  ${F.dup && !F.dupOk ? `<section class="warn"><p>${esc(w.dup(addrLine(F.dup), roomsTxt(F.dup.rooms), fmtPrice(F.dup), ago(F.dup.created_at)))}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ghost sm" href="#/edit/${F.dup.id}">${esc(w.openThat)}</a><button class="btn ghost sm" data-a="dup-ok">${esc(w.different)}</button></div></section>` : ''}
  <section style="display:flex;flex-direction:column;gap:8px"><span class="lbl">${esc(w.photos)}</span><div class="photos">${F.photos.map((u, i) => `<div class="pt ${i === 0 ? 'main' : ''}"><img src="${esc(u)}" alt=""><button class="x" aria-label="Remove" data-a="ph-del" data-i="${i}">${IC.x}</button>${i ? `<button class="mk" data-a="ph-main" data-i="${i}">${esc(w.makeMain)}</button>` : ''}</div>`).join('')}${Array.from({ length: F.uploading }, () => `<div class="pt"><span class="up">${esc(w.uploading)}</span></div>`).join('')}<label class="pt add">${I('<path d="M12 5v14M5 12h14"/>', 22)}<span>${esc(w.addPhotos)}</span><input type="file" accept="image/*" multiple data-a="photos" hidden></label></div><p class="help">${esc(w.photosHelp)}</p></section>
  <div class="seg" style="grid-template-columns:1fr 1fr"><button aria-pressed="${F.deal === 'sale'}" data-a="deal" data-v="sale">${esc(w.forSale)}</button><button aria-pressed="${F.deal === 'rent'}" data-a="deal" data-v="rent">${esc(w.forRent)}</button></div>
  <div class="grid2">
  <label class="fld"><span class="lbl">${esc(w.type)}</span>${fsel('property_type', PTYPE_KEYS.map(k => [k, w.ptypes[k]]), F.property_type)}</label>
  <label class="fld"><span class="lbl">${esc(w.price)}</span><input class="inp" data-f="price" inputmode="numeric" dir="ltr" value="${esc(F.price === '' ? '' : Number(F.price).toLocaleString('en-US'))}" placeholder="₪"></label>
  <label class="fld"><span class="lbl">${esc(w.roomsL)}</span><input class="inp" data-f="rooms" inputmode="decimal" dir="ltr" value="${esc(F.rooms)}"></label>
  <label class="fld"><span class="lbl">${esc(w.size)}</span><input class="inp" data-f="size_sqm" inputmode="numeric" dir="ltr" value="${esc(F.size_sqm)}"></label>
  <label class="fld"><span class="lbl">${esc(w.floorL)}</span><input class="inp" data-f="floor" inputmode="numeric" dir="ltr" value="${esc(F.floor)}" placeholder="0 = ${esc(w.ground)}"></label>
  <label class="fld"><span class="lbl">${esc(w.city)}</span>${fsel('city_id', S.cities.map(c => [c.id, pn(c)]), F.city_id)}</label></div>
  <label class="fld"><span class="lbl">${esc(w.area)}</span>${fsel('neighborhood_id', hoods.map(h => [h.id, pn(h)]), F.neighborhood_id)}</label>
  <label class="fld"><span class="lbl">${esc(w.street)} <span class="opt">(${esc(w.optional)})</span></span><input class="inp" data-f="street" value="${esc(F.street)}" autocomplete="off"><span class="help">${esc(w.streetHelp)}</span></label>
  <section style="display:flex;flex-direction:column;gap:8px"><span class="lbl">${esc(w.features)}</span><div class="feat">${FEAT_KEYS.map(k => { const on = k === 'parking' ? F.parking > 0 : F.features.includes(k); return `<button class="chip" aria-pressed="${on}" data-a="feat" data-v="${k}">${esc(w.feats[k])}</button>`; }).join('')}</div></section>
  <label class="fld"><span class="lbl">${esc(w.desc)}</span><textarea class="inp" data-f="description" rows="4">${esc(F.description)}</textarea></label>
  ${F.missing ? `<p class="err">${esc(w.need)} ${esc(F.missing.join(', '))}</p>` : ''}
  </main><div class="bottombar"><div class="in"><button class="btn pri big full" data-a="publish" ${F.busy === 'pub' ? 'disabled' : ''}>${esc(editing ? w.saveChanges : w.publish)}</button>${editing ? '' : `<p class="small center">${esc(w.publishHelp)}</p>`}<p class="small center" data-savestate aria-live="polite"></p></div></div>`;
}
function vLive(id, mode) {
  const w = t(), x = S.listings.find(l => l.id === id); if (!x) { setTimeout(() => go('#/listings')); return ''; }
  const facts = [x.rooms != null ? `<b style="font-weight:600;color:var(--ink)">${x.rooms}</b> ${esc(w.rooms)}` : '', x.size_sqm ? `<b style="font-weight:600;color:var(--ink)">${x.size_sqm}</b> ${esc(w.sqm)}` : '', x.floor != null && x.floor !== '' ? esc(+x.floor === 0 ? w.ground : w.floor + ' ' + x.floor) : ''].filter(Boolean).join(' · ');
  const upd = mode === 'updated';
  return header() + `<main style="padding:28px 20px 40px;gap:14px"><div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center"><span style="width:60px;height:60px;border-radius:50%;background:#DCFCE7;display:flex;align-items:center;justify-content:center;color:var(--green)">${IC.big}</span><h1 style="font-size:26px;font-weight:700;color:var(--ink)">${esc(upd ? w.updated_h : w.live_h)}</h1><p style="font-size:15px;color:var(--t3)">${esc(upd ? w.updated_p : w.live_p)}</p></div>
  <div class="card lcard">${x.photos?.[0] ? `<img src="${esc(x.photos[0])}" alt="">` : ''}<div class="bd"><span class="lab ${x.deal === 'rent' ? 'rent' : ''}">${esc(x.deal === 'rent' ? w.forRent : w.forSale)}<span> · ${esc(ago(x.published_at))}</span></span><b class="price" style="font-size:24px">${esc(fmtPrice(x))}</b><span style="font-size:15px;color:var(--t2)">${facts}</span><span style="font-size:15px;color:var(--t3)">${esc(addrLine(x) + (x.street ? ', ' + hoodName(x) : ''))}</span></div></div>
  <div class="grid2" style="gap:10px"><button class="btn soft" data-a="view" data-id="${x.id}">${IC.eye}${esc(w.view)}</button><button class="btn soft" data-a="copy" data-id="${x.id}">${IC.link}${esc(w.copy)}</button></div>
  <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px"><h2 style="font-size:18px;font-weight:600;color:var(--ink);line-height:1.35;text-align:center">${esc(w.postQ)}</h2><a class="btn pri big" href="${CFG.maker}" data-a="post" data-id="${x.id}">${IC.post}${esc(w.makePost)}</a></div>
  <a class="btn soft" href="#/add">${IC.plus}${esc(w.another)}</a><a href="#/listings" style="text-align:center;font-size:15px;font-weight:600;color:var(--t2);text-decoration:underline">${esc(w.back)}</a></main>`;
}
function vPosts() { const w = t(); return header() + `<main><div class="ptitle"><h1>${esc(w.posts_h)}</h1><p>${esc(w.posts_p)}</p></div><div class="card" style="padding:18px;display:flex;flex-direction:column;gap:14px;margin-top:8px"><p style="font-size:15px;line-height:1.5;color:var(--t2)">${esc(w.posts_soon)}</p><a class="btn soft" href="${CFG.maker}">${IC.post}${esc(w.openMaker)}</a></div></main>` + nav(1); }
function vProfile() {
  const w = t(), m = S.me || {};
  const row = (ic, title, sub, attrs) => `<button class="mi" ${attrs} style="padding:14px"><span style="width:40px;height:40px;border-radius:10px;background:#F5F5F4;display:flex;align-items:center;justify-content:center;color:var(--t2);flex:none">${ic}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:600">${esc(title)}</span><span class="meta">${esc(sub)}</span></span></button>`;
  return header() + `<main><div class="ptitle"><h1>${esc(w.prof_h)}</h1><p>${esc(w.prof_p)}</p></div>
  <section class="card" style="overflow:hidden"><div style="padding:16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><span class="ava" style="width:56px;height:56px">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" alt="">` : IC.user}</span><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:600;color:var(--ink)">${esc(m.name || '')}</div><div class="meta">${esc([m.office, m.phone].filter(Boolean).join(' · '))}</div></div></div>
  <div style="display:flex;align-items:center;gap:8px;background:#F7F5F2;border-radius:10px;padding:10px 12px"><span style="color:var(--blue);display:flex">${IC.link}</span><b dir="ltr" style="flex:1;font-size:15px;font-weight:600;color:var(--ink);text-align:start">diradeals.com/${esc(m.slug || '')}</b></div>
  <div class="grid2" style="gap:10px"><button class="btn ghost" data-a="view-page">${IC.eye}${esc(w.viewPage)}</button><button class="btn pri" data-a="share-page">${IC.share}${esc(w.share)}</button></div></div></section>
  <section class="card" style="overflow:hidden">${row(IC.edit, w.editDetails, [m.name, m.phone].filter(Boolean).join(' · '), 'data-a="edit-details"')}
  <div class="mi" style="padding:14px;cursor:default"><span style="width:40px;height:40px;border-radius:10px;background:#F5F5F4;display:flex;align-items:center;justify-content:center;flex:none">${I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>')}</span><span style="flex:1;font-size:15px;font-weight:600">${esc(w.lang)}</span><div class="seg" style="grid-template-columns:1fr 1fr;width:150px"><button aria-pressed="${S.lang === 'en'}" data-a="lang" data-v="en">English</button><button aria-pressed="${S.lang === 'he'}" data-a="lang" data-v="he">עברית</button></div></div>
  ${row(I('<path d="M15 4h4v16h-4M10 17l-5-5 5-5M5 12h11"/>'), w.signout, '', 'data-a="signout"')}</section></main>` + nav(2);
}

/* ---------- sheets ---------- */
function sheet(html) { closeSheet(); const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.dataset.a = 'close-sheet'; const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.innerHTML = '<span class="grab"></span>' + html; document.body.append(bg, sh); sh.querySelector('button')?.focus(); }
function closeSheet() { document.querySelectorAll('.sheet,.sheet-bg').forEach(e => e.remove()); }
function menu(id) {
  const w = t(), x = S.listings.find(l => l.id === id); if (!x) return;
  const sold = x.status !== 'active';
  sheet(`<div style="display:flex;align-items:center;gap:14px;padding:6px 6px 14px;border-bottom:1px solid #F0EEEA">${x.photos?.[0] ? `<img src="${esc(x.photos[0])}" alt="" style="width:96px;height:72px;border-radius:10px;object-fit:cover;flex:none">` : ''}<div style="display:flex;flex-direction:column;gap:3px;min-width:0"><b class="price" style="font-size:21px">${esc(fmtPrice(x))}</b><span class="addr">${esc(addrLine(x))}</span><span class="meta">${esc(metaLine(x))}</span></div></div>
  <button class="mi" data-a="m-edit" data-id="${id}">${IC.edit}${esc(w.m_edit)}</button>
  <a class="mi" href="${CFG.maker}" data-a="post" data-id="${id}">${IC.post}<span>${esc(w.m_post)}<small>${esc(w.m_postSub)}</small></span></a>
  <button class="mi" data-a="view" data-id="${id}">${IC.eye}${esc(w.m_view)}</button>
  <button class="mi" data-a="copy" data-id="${id}">${IC.link}${esc(w.m_copy)}</button>
  <button class="mi" data-a="m-status" data-id="${id}">${IC.check}${esc(sold ? w.m_active : x.deal === 'rent' ? w.m_rented : w.m_sold)}</button>
  <button class="mi danger" data-a="m-del" data-id="${id}">${IC.trash}${esc(w.m_del)}</button>
  <button class="btn soft" style="min-height:50px;margin-top:8px" data-a="close-sheet">${esc(w.cancel)}</button>`);
}
function confirmDel(id) { const w = t(); sheet(`<p style="font-size:16px;line-height:1.5;color:var(--ink);padding:8px 4px 12px">${esc(w.delQ)}</p><button class="btn full" style="min-height:50px;background:var(--red);color:#fff" data-a="m-del-yes" data-id="${id}">${esc(w.del)}</button><button class="btn soft full" style="min-height:50px" data-a="close-sheet">${esc(w.cancel)}</button>`); }

/* ---------- render + routing ---------- */
const app = () => $('#app');
function setLang(l) { S.lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr'; try { localStorage.setItem('ds-lang', l); } catch {} }
async function render() {
  closeSheet(); setLang(S.lang);
  const h = location.hash || '#/listings', [, r, id, extra] = h.split('/');
  if (!S.session) { app().innerHTML = vSignup(); return; }
  if (!S.loaded) { app().innerHTML = '<div class="loading"><span class="spin"></span></div>'; return; }
  if (!isDone(S.me) && r !== 'details') { location.replace('#/details'); return; }
  let html;
  switch (r) {
    case 'details': html = vDetails(isDone(S.me)); break;
    case 'add': if (!S.form || !S.form.isNew) S.form = { ...emptyForm(), isNew: true }; html = vForm(); break;
    case 'edit': { const x = S.listings.find(l => l.id === id); if (!x) { go('#/listings'); return; } if (!S.form || S.form.id !== id) S.form = formFrom(x); html = vForm(); break; }
    case 'live': html = vLive(id, extra); break;
    case 'drafts': html = vDrafts(); break;
    case 'posts': html = vPosts(); break;
    case 'profile': html = vProfile(); break;
    default: html = vListings();
  }
  app().innerHTML = html; window.scrollTo(0, 0);
  if (r === 'details') checkSlug();
}
window.addEventListener('hashchange', () => {
  const r = (location.hash.split('/')[1] || ''), F = S.form;
  if (r !== 'add' && r !== 'edit') { if (F && F.is_draft && (F.id || meaningful(F)) && r !== 'live') { clearTimeout(saveTimer); saveDraft(F).then(() => toast(t().savedDraft)); } if (rec) stopRec(); S.form = null; }
  render();
});

async function copyGooglePhoto(url) {
  try { const r = await fetch(url); if (!r.ok) throw 0; const b = await resize(await r.blob(), 600); const u = await db.upload(`${S.me.id}/profile/${rid()}.jpg`, b); await db.updateMe(S.me.id, { headshot_url: u }); S.me.headshot_url = u; }
  catch { try { await db.updateMe(S.me.id, { headshot_url: url }); S.me.headshot_url = url; } catch {} }
  render();
}
async function loadAll() {
  const uid = S.session.user.id;
  const [me, pl, ls] = await Promise.all([db.me(uid), S.cities.length ? null : db.places(), db.listings(uid)]);
  S.me = me; if (pl) { S.cities = pl.cities; S.hoods = pl.hoods; } S.listings = ls;
  const gm = S.session.user.user_metadata || {};
  if (!S.me.name && (gm.full_name || gm.name)) S.me.name = gm.full_name || gm.name; // prefill from Google; saved with Your details
  const pic = gm.avatar_url || gm.picture;
  if (!S.me.headshot_url && pic && !FAKE) copyGooglePhoto(pic.replace(/=s\d+-c$/, '=s600-c'));
  S.events = await db.events(ls.filter(x => !x.is_draft).map(x => x.id));
  S.loaded = true;
}
async function onSession(s) {
  const had = S.session?.user?.id; S.session = s;
  if (!s) { S.loaded = false; S.me = null; S.listings = []; render(); return; }
  if (had === s.user.id && S.loaded) return;
  S.loaded = false; render();
  try { await loadAll(); } catch (e) { console.error(e); toast(t().err); }
  if (location.hash.includes('access_token') || location.search.includes('code=')) history.replaceState(null, '', location.pathname + (FAKE ? '?fake' : '') + '#/listings');
  render();
}

/* ---------- details logic ---------- */
let slugTimer;
async function checkSlug() {
  const inp = $('#slug'), out = $('[data-slug-state]'); if (!inp || !out) return;
  const v = inp.value.trim().toLowerCase(); if (inp.value !== v) inp.value = v;
  clearTimeout(slugTimer); out.innerHTML = '';
  if (!v) return;
  if (!/^[a-z0-9]([a-z0-9-]{1,28})[a-z0-9]$/.test(v) || v.includes('--')) { out.innerHTML = `<span class="err" style="font-size:12px">${esc(t().badSlug)}</span>`; return; }
  slugTimer = setTimeout(async () => { try { const ok = v === S.me.slug || await db.slugAvailable(v); if ($('#slug')?.value.trim() !== v) return; out.innerHTML = ok ? `<span class="ok">${IC.check}${esc(t().available)}</span>` : `<span class="err" style="font-size:12px">${esc(t().taken)}</span>`; } catch {} }, 350);
}
async function saveDetails() {
  const f = $('[data-form="details"]'), w = t(), err = $('[data-err]'), btn = $('[data-a="save-details"]');
  const v = k => (f.elements[k]?.value || '').trim();
  const name = v('name'), phone = v('phone'), slug = v('slug').toLowerCase();
  const fail = m => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center' }); };
  if (!name) return fail(w.needName);
  if (phone.replace(/\D/g, '').length < 9) return fail(w.needPhone);
  btn.disabled = true;
  try {
    await db.updateMe(S.me.id, { name, phone, office: v('office') || null, license_no: v('license_no') || null });
    if (slug && slug !== S.me.slug) { try { S.me.slug = await db.claimSlug(slug); } catch (e) { btn.disabled = false; return fail(/taken/.test(e.message) ? w.taken : w.badSlug); } }
    Object.assign(S.me, { name, phone, office: v('office') || null, license_no: v('license_no') || null });
    const wasNew = location.hash === '#/details' && !S.listings.length;
    S.form = null; go(wasNew ? '#/listings' : '#/profile'); if (!wasNew) toast(w.saved);
  } catch (e) { console.error(e); btn.disabled = false; fail(w.err); }
}
async function uploadHeadshot(file) {
  try { const b = await resize(file, 600); const url = await db.upload(`${S.me.id}/profile/${rid()}.jpg`, b); await db.updateMe(S.me.id, { headshot_url: url }); S.me.headshot_url = url; render(); } catch (e) { console.error(e); toast(t().err); }
}

/* ---------- listing form logic ---------- */
let saveTimer, saving = Promise.resolve();
function rowFromForm(F) {
  const num = v => v === '' || v == null ? null : Number(String(v).replace(/[^\d.]/g, '')) || (String(v).trim() === '0' ? 0 : null);
  const r = {
    deal: F.deal, property_type: F.property_type || 'flat', price: num(F.price), rooms: num(F.rooms), size_sqm: num(F.size_sqm) && Math.round(num(F.size_sqm)), floor: F.floor === '' ? null : Math.round(Number(F.floor)) || 0,
    city_id: F.city_id ? +F.city_id : (S.hoods.find(h => h.id == F.neighborhood_id)?.city_id ?? null), neighborhood_id: F.neighborhood_id ? +F.neighborhood_id : null, street: F.street.trim() || null,
    features: F.features.filter(k => k !== 'parking'), parking: F.parking || null, photos: F.photos, main_photo_url: F.photos[0] || null, lang: S.lang, description: F.description.trim() || null
  };
  r['description_' + S.lang] = r.description;
  return r;
}
const meaningful = F => !!(F.price || F.rooms || F.street || F.photos.length || F.description || F.neighborhood_id);
function scheduleSave() { const F = S.form; if (!F || !F.is_draft || !meaningful(F)) return; clearTimeout(saveTimer); setSaveState(t().saving); saveTimer = setTimeout(() => saveDraft(), 900); }
function setSaveState(s) { const el = $('[data-savestate]'); if (el) el.textContent = s; }
function saveDraft(F0) {
  saving = saving.then(async () => {
    const F = F0 || S.form; if (!F || !F.is_draft || !meaningful(F)) return;
    try {
      const row = rowFromForm(F);
      if (!F.id) { const x = await db.insert({ ...row, agent_id: S.me.id, is_draft: true }); F.id = x.id; F.slug = x.slug; S.listings.unshift(x); }
      else { const x = await db.update(F.id, row); replaceListing(x); }
      if (S.form === F) setSaveState(t().savedDraft);
    } catch (e) { console.error(e); setSaveState(navigator.onLine ? t().err : t().offline); }
  });
  return saving;
}
function replaceListing(x) { const i = S.listings.findIndex(l => l.id === x.id); if (i >= 0) S.listings[i] = x; else S.listings.unshift(x); }
function findDup(F) {
  const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9֐-׿]/g, '');
  return S.listings.find(x => x.id !== F.id && !x.is_draft && ((F.street && norm(x.street) && norm(x.street) === norm(F.street)) || (F.rooms && F.price && +x.rooms === +F.rooms && +x.price === +String(F.price).replace(/\D/g, '') && (!F.neighborhood_id || x.neighborhood_id == F.neighborhood_id)) || (F.photos[0] && x.photos?.[0] === F.photos[0]))) || null;
}
async function addPhotos(files) {
  const F = S.form; files = [...files].filter(f => f.type.startsWith('image/')); if (!files.length) return;
  F.uploading += files.length; render();
  if (!F.id && F.is_draft) { clearTimeout(saveTimer); await saving; if (!F.id) { try { const x = await db.insert({ ...rowFromForm(F), agent_id: S.me.id, is_draft: true }); F.id = x.id; F.slug = x.slug; S.listings.unshift(x); } catch (e) { console.error(e); F.uploading = 0; render(); return toast(t().err); } } }
  for (const f of files) {
    try { const b = await resize(f); const url = await db.upload(`${S.me.id}/${F.id || 'new'}/${rid()}.jpg`, b); F.photos.push(url); } catch (e) { console.error(e); toast(t().err); }
    F.uploading--; if (S.form === F) render();
  }
  if (F.is_draft) scheduleSave(); else F.dirty = true;
}
const PT_MAP = { apt: 'flat', garden: 'garden', penthouse: 'penthouse', duplex: 'duplex', house: 'house', cottage: 'cottage', semi: 'semi', studio: 'flat', unit: 'flat' };
const FT_MAP = { safe: 'safe_room', storage: 'storage', elevator: 'elevator', balcony: 'balcony', garden: 'garden', ac: 'ac' };
function matchPlace(txt, list) { if (!txt) return null; const n = s => (s || '').toLowerCase().replace(/[׳'"״\s.-]/g, ''); const q = n(txt); return list.find(p => n(p.name_en) === q || n(p.name_he) === q) || list.find(p => (n(p.name_en) && q.includes(n(p.name_en))) || (n(p.name_he) && q.includes(n(p.name_he)))) || null; }
function applyAI(o) {
  const F = S.form;
  if (o.deal === 'rent') F.deal = 'rent'; else if (o.deal && o.deal !== 'unknown') F.deal = 'sale';
  if (o.ptype && PT_MAP[o.ptype]) F.property_type = PT_MAP[o.ptype];
  if (o.price != null) F.price = o.price; if (o.rooms != null) F.rooms = o.rooms; if (o.sqm != null) F.size_sqm = o.sqm;
  if (o.floor != null && /^\d+/.test(o.floor)) F.floor = parseInt(o.floor, 10);
  const city = matchPlace(o.city, S.cities), hood = matchPlace(o.hood, S.hoods.filter(h => !city || h.city_id === city.id));
  if (hood) { F.neighborhood_id = hood.id; F.city_id = hood.city_id; } else if (city) F.city_id = city.id;
  if (o.street) F.street = o.street;
  (o.feats || []).forEach(k => { if (k === 'parking') F.parking = 1; else if (FT_MAP[k] && !F.features.includes(FT_MAP[k])) F.features.push(FT_MAP[k]); });
  if (o.headline && !F.description) F.description = o.headline;
  F.filled = true; F.dup = findDup(F);
}
async function fillAI(extra = {}) {
  const F = S.form, txt = F.aiText.trim();
  if (!txt && !extra.images) return;
  F.busy = 'ai'; render();
  try {
    const url = /^https?:\/\/\S+$/.test(txt) ? txt : null;
    const o = await ai(url ? { url } : extra.images ? { images: extra.images, text: txt } : { text: txt });
    applyAI(o);
  } catch (e) { toast(e.code === 'blocked' ? t().aiBlocked : t().aiFail, 4000); }
  F.busy = ''; if (S.form === F) { render(); scheduleSave(); }
}
let rec;
async function startRec() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast(t().micNo);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const chunks = []; const mr = new MediaRecorder(stream);
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    mr.onstop = async () => { stream.getTracks().forEach(x => x.stop()); const F = S.form; if (!F) return; F.busy = 'ai'; render();
      try { const audio = await toDataUrl(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); const r = await ai({ mode: 'audio', audio }); F.aiText = (F.aiText ? F.aiText + '\n' : '') + (r.text || ''); F.busy = ''; await fillAI(); } catch { F.busy = ''; render(); toast(t().aiFail); } };
    mr.start(); rec = { mr, timer: setTimeout(() => stopRec(), 120000) }; S.form.busy = 'rec'; render();
  } catch { toast(t().micNo); }
}
function stopRec() { if (!rec) return; clearTimeout(rec.timer); rec.mr.state !== 'inactive' && rec.mr.stop(); rec = null; }
async function publish() {
  const F = S.form, w = t(); clearTimeout(saveTimer); await saving;
  const r = rowFromForm(F), miss = [];
  if (r.price == null) miss.push(w.needPrice); if (r.rooms == null) miss.push(w.needRooms); if (!r.neighborhood_id && !r.city_id) miss.push(w.needArea); if (!F.photos.length) miss.push(w.needPhotos);
  if (miss.length) { F.missing = miss; render(); setTimeout(() => $('.err')?.scrollIntoView({ block: 'center' })); return; }
  if (!F.dupOk && (F.dup = findDup(F))) { F.missing = null; render(); return; }
  const wasDraft = F.is_draft; F.busy = 'pub'; render();
  try {
    const row = { ...r, is_draft: false, publish: true };
    const x = F.id ? await db.update(F.id, row) : await db.insert({ ...row, agent_id: S.me.id });
    replaceListing(x); S.form = null;
    if (!S.events.length) S.events = await db.events(S.listings.filter(l => !l.is_draft).map(l => l.id));
    go('#/live/' + x.id + (wasDraft ? '' : '/updated'));
  } catch (e) { console.error(e); F.busy = ''; render(); toast(w.err); }
}
async function setStatus(id) {
  const x = S.listings.find(l => l.id === id), active = x.status === 'active';
  try { replaceListing(await db.update(id, { status: active ? (x.deal === 'rent' ? 'rented' : 'sold') : 'active' })); closeSheet(); render(); toast(active ? t().markedSold : t().markedActive); } catch (e) { console.error(e); toast(t().err); }
}
async function delListing(id) {
  const x = S.listings.find(l => l.id === id);
  try { await db.remove(id); await db.unload((x.photos || []).map(pathOf).filter(Boolean)).catch(() => {}); S.listings = S.listings.filter(l => l.id !== id); closeSheet(); render(); toast(t().deleted); } catch (e) { console.error(e); toast(t().err); }
}
function openSite(x) { toast(t().soonSite, 3600); } // the website isn't live yet; switch to window.open(listingUrl(x)) at launch

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id, F = S.form;
  const handled = {
    'close-sheet': () => closeSheet(), menu: () => menu(id), 'm-edit': () => { closeSheet(); go('#/edit/' + id); }, 'm-status': () => setStatus(id), 'm-del': () => confirmDel(id), 'm-del-yes': () => delListing(id),
    view: () => openSite(S.listings.find(l => l.id === id)), copy: () => copy(listingUrl(S.listings.find(l => l.id === id))),
    drafts: () => go('#/drafts'), 'soon-batch': () => toast(t().pasteManyP),
    'f-deal': () => { S.filter.deal = el.dataset.v; render(); },
    deal: () => { F.deal = el.dataset.v; render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    feat: () => { const k = el.dataset.v; if (k === 'parking') F.parking = F.parking ? 0 : 1; else F.features = F.features.includes(k) ? F.features.filter(x => x !== k) : [...F.features, k]; el.setAttribute('aria-pressed', String(k === 'parking' ? !!F.parking : F.features.includes(k))); F.is_draft ? scheduleSave() : (F.dirty = true); },
    'ph-del': () => { const [u] = F.photos.splice(+el.dataset.i, 1); render(); F.is_draft ? scheduleSave() : (F.dirty = true); if (F.is_draft && pathOf(u)) db.unload([pathOf(u)]).catch(() => {}); },
    'ph-main': () => { const [u] = F.photos.splice(+el.dataset.i, 1); F.photos.unshift(u); render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    fill: () => fillAI(), rec: () => startRec(), 'rec-stop': () => stopRec(), 'dup-ok': () => { F.dupOk = true; render(); }, publish: () => publish(),
    'save-details': () => saveDetails(), 'edit-details': () => go('#/details'), 'view-page': () => toast(t().pageSoon, 3200),
    'share-page': async () => { const u = pageUrl(); if (navigator.share) { try { await navigator.share({ url: u }); } catch {} } else copy(u); },
    lang: () => { setLang(el.dataset.v); render(); }, signout: async () => { await db.signOut(); location.hash = ''; },
    google: async () => { try { await db.google(); } catch { toast(t().err); } },
    resend: async () => { try { await db.sendLink(S.sent); toast(t().sent_h); } catch { toast(t().err); } }, 'other-email': () => { S.sent = null; render(); },
    post: () => {}
  }[a];
  if (!handled) return;
  if (el.tagName === 'A' && a !== 'post') e.preventDefault();
  if (el.tagName === 'BUTTON' && el.closest('form')) e.preventDefault();
  await handled();
});
document.addEventListener('submit', async e => {
  const f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault();
  const btn = f.querySelector('[type=submit]'); btn && (btn.disabled = true);
  try {
    if (k === 'email') { const em = f.elements.email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { btn.disabled = false; return; } await db.sendLink(em); S.sent = em; render(); }
    if (k === 'code') { await db.verifyCode(S.sent, f.elements.code.value.trim()); }
  } catch (err) { console.error(err); const m = String(err?.message || '') + (err?.status || ''); toast(/429|rate limit|security purposes/i.test(m) ? t().tooMany : k === 'code' ? t().badCode : t().err, 4000); btn && (btn.disabled = false); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'slug') { if (S.form) S.form.slug = el.value; return checkSlug(); }
  if (el.closest('[data-form="details"]')) { const p = $(`[data-p="${el.name}"]`); if (p) p.textContent = el.value || (el.name === 'name' ? t().name : ''); if (el.name === 'name' && !S.form?.slug && (!S.me.slug || /^[0-9a-f]{8}$/.test(S.me.slug))) { const s = $('#slug'); if (s) { s.value = suggestSlug({ name: el.value }); checkSlug(); } } return; }
  const k = el.dataset.f, F = S.form; if (!k || !F) return;
  F[k] = k === 'price' ? el.value.replace(/[^\d]/g, '') : el.value;
  if (k === 'aiText') return;
  F.missing = null; F.is_draft ? scheduleSave() : (F.dirty = true);
});
document.addEventListener('change', async e => {
  const el = e.target, a = el.dataset.a, F = S.form;
  if (a === 'f-area') { S.filter.area = el.value; return render(); }
  if (a === 'f-sort') { S.filter.sort = el.value; return render(); }
  if (a === 'headshot' && el.files[0]) return uploadHeadshot(el.files[0]);
  if (a === 'photos') return addPhotos(el.files);
  if (a === 'shot') { const imgs = []; for (const f of [...el.files].slice(0, 5)) imgs.push(await toDataUrl(await resize(f, 1400))); return fillAI({ images: imgs }); }
  const k = el.dataset.f; if (!k || !F) return;
  F[k] = el.value;
  if (k === 'city_id') { if (F.neighborhood_id && S.hoods.find(h => h.id == F.neighborhood_id)?.city_id != el.value) F.neighborhood_id = ''; render(); }
  if (k === 'neighborhood_id' && el.value) { F.city_id = S.hoods.find(h => h.id == el.value)?.city_id || F.city_id; render(); }
  if (k === 'price') { el.value = F.price ? Number(F.price).toLocaleString('en-US') : ''; }
  if (k === 'street' || k === 'price' || k === 'rooms') { const d = findDup(F); if (d && !F.dupOk && d !== F.dup) { F.dup = d; render(); } }
  F.missing = null; F.is_draft ? scheduleSave() : (F.dirty = true);
});
window.addEventListener('beforeunload', e => { if (S.form && !S.form.is_draft && S.form.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- start ---------- */
setLang(S.lang);
db.onAuth(s => onSession(s));
db.session().then(s => onSession(s)).catch(() => onSession(null));
window.__studio = { S, db, render }; // for tests
