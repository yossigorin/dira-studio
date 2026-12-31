// Dira Studio by Dira Deals: listing-first app (accounts + listings saved in Supabase).
import { createClient } from './vendor/supabase.min.js';

const CFG = {
  url: 'https://onvjkrdalprfjamoezsd.supabase.co',
  key: 'sb_publishable__wihyTVOKR6ceg9bxLrj_w_88I8kUB0', // publishable key: safe in the browser, the database rules protect the data
  // The demo Studio (studio-demo.diradeals.com or a workers.dev preview) links to the demo website.
  site: /^studio-demo\.|\.workers\.dev$/.test(location.hostname) ? 'https://demo.diradeals.com' : 'https://diradeals.com',
  google: true,
  email: /[?&]email\b/.test(location.search), // email sign-in hidden (Supabase's built-in sender is limited); add ?email to the address to use it
  ai: '/.netlify/functions/read-listing',
  maker: 'maker.html',
  contact: 'mailto:yossigorin@gmail.com?subject=Dira%20Studio%20license'
};
const FAKE = new URLSearchParams(location.search).has('fake');
const INVITE = new URLSearchParams(location.search).get('invite');
try { if (new URLSearchParams(location.search).get('from') === 'site') sessionStorage.setItem('ds-from', 'site'); } catch {}
const fromSite = () => { try { return sessionStorage.getItem('ds-from') === 'site'; } catch { return false; } };
const clearFrom = () => { try { sessionStorage.removeItem('ds-from'); } catch {} };
// Opened straight on "Add a listing" from diradeals.com (List a property > I'm an agent): the back arrow returns to the site (31 Dec).
const SITE_BACK = (() => { try { const b = new URLSearchParams(location.search).get('back') || ''; if (!location.hash.startsWith('#/add')) return null; if (/^\/(en|he)\/[a-z\/-]*$/.test(b)) return 'https://diradeals.com' + b; return /^https:\/\/(www\.)?diradeals\.com\//.test(document.referrer) ? document.referrer : null; } catch { return null; } })();

/* ---------- words ---------- */
const W = {
  en: {
    by: 'by DIRA DEALS', signup_h: 'Put your listings where local buyers look.', signup_p: 'Free for agents. Buyers contact you directly, and every listing becomes a post in your brand.',
    founding: 'Founding agents get Pro free', google: 'Continue with Google', email: 'Continue with email', emailPh: 'Your email', sendLink: 'Send sign-in link',
    nopw: 'No password needed. We send you a sign-in link.', gnote: 'No password needed. Use the Google account on your phone.', tooMany: 'Too many tries. Wait a few minutes, then try again.', badCode: 'That code didn\'t work. Check it or send a new one.', terms: 'By continuing you agree to the Terms and Privacy policy.',
    sent_h: 'Check your email', sent_p: 'We sent a sign-in link to {e}. Open it on this phone to continue.', codePh: '6-digit code', useCode: 'Got a code instead? Enter it here.', verify: 'Sign in', resend: 'Send again', otherEmail: 'Use a different email',
    det_h: 'Your details', det_p: 'These appear on your listings and your Dira Deals page.', prev: 'How buyers see you', prevsub: 'On every listing and on your page.',
    addPhoto: 'Add your photo', changePhoto: 'Change photo', name: 'Full name', phone: 'Phone', phoneHelp: 'Buyers call and WhatsApp this number.', cropH: 'Move and zoom your photo', done: 'Done',
    office: 'Company', officeHelp: 'Your agency or business name.', needOffice: 'Add your company name.', optional: 'optional', required: 'Required', lic: 'Broker license number', verified: 'Verified', licHelp: "Needed to show your listings on Dira Deals. We check it with the Ministry of Justice list of licensed agents.", licReq: "Add your broker license number.", licBad: "License numbers are digits only.", licChecking: "Checking the government list…", licNotFound: "We couldn't find {n} in the Ministry of Justice list of licensed agents. Check the number on your license.", licErr: "We couldn't check the list right now. Try again in a minute.", licMistake: "Think this is a mistake? Contact Dira Deals", licOk: "Licensed agent. Found in the Ministry of Justice list as", licYouH: "Is this you?", licYouP: "License {n} is registered to:", licActive: "Active license", licYouNote: "Your license number and this name appear on your Dira Deals page, so buyers and other agents can see it.", licYes: "Yes, that's me", licNo: "No, fix the number", officePh: "e.g. Levine Realty", plH: "Link on posts", plPro: "PRO options are free for founding agents.", plNo: "No link", plChange: "Change", plDD: "My Dira Deals page", plWeb: "My website", plNone: "None", plHelp: "Shown under your phone number on every post and story.", plWebPh: "yourwebsite.co.il", plWebBad: "Add your website address.", adminH: "Admin", adminRow: "Admin", adminP: "Things that need your attention. A red dot on your photo means something new came in.", adminNone: "Nothing needs your attention right now.", flagsH: "Flags", reportsH: "Reported listings", agentsH: "All agents", agentsP: "Open an agent to hide one of their listings from Dira Deals, or to suspend their account.", agentsQ: "Name, company or license number", fDup: "Used license {l}, which {o} already confirmed.", fDupDo: "Two accounts with one license. Contact both and check who is real. Suspend the one that isn't.", fName: "Name check unclear. License {l} is registered to:", fNameDo: "Check that this is the same person (a nickname or married name is fine). If not, suspend.", fFine: "Looks fine", dismiss: "Dismiss", suspend: "Suspend agent", unsuspend: "Undo suspension", suspended: "Suspended", suspP: "All their listings disappear from Dira Deals and they can't publish. You can undo it any time.", rReasons: {"sold": "Already sold or rented", "wrong": "Wrong price or details", "fake": "Looks fake or a scam", "inappropriate": "Inappropriate photos or text", "other": "Something else"}, rDo: "Check the listing. If the report is right, hide it and let the agent know.", hideL: "Hide listing", showL: "Show again", hiddenBy: "Hidden by you", openL: "Open", cWa: "WhatsApp", cCall: "Call", cMail: "Email", licensed: "Licensed", notLicensed: "No license yet", adNL: "{n} listings", hiddenNote: "Hidden by Dira Deals", suspNote: "Your account is suspended, so your listings don't show on Dira Deals. Contact Dira Deals.", fromSiteH: "List your property on Dira Deals", fromSiteP: "Sign in to Dira Studio, the free Dira Deals app where agents add listings and make posts.", backDD: "Back to Dira Deals", logo: 'Company logo', logoHelp: 'Shows on your posts next to your name. A PNG with a clear background looks best.', logoAdd: 'Add logo', logoChange: 'Change', remove: 'Remove',
    addr: 'Your Dira Deals username', addrHelp: 'Your full name works best, like yossi-gorin.', yourPage: 'Your page:', available: 'Available', taken: 'Taken. Try another.', badSlug: 'Use 3 to 30 letters, numbers or dashes.', create: 'Continue', save: 'Save',
    needName: 'Add your name.', needPhone: 'Add a phone number buyers can call.',
    c_h: 'Create', c_l: 'Listing', c_ls: 'A home for sale or rent, published on Dira Deals.', c_p: 'Post', c_ps: 'A branded image of one of your listings, for Instagram, Facebook or WhatsApp.', c_v: 'Video', c_vs: 'Up to 60 seconds about you or a home, for your page and social media.',
    em_h: 'Add your first listing', em_p: 'Paste the text from your ad or record it. We fill in the form.', csv: 'Upload a spreadsheet', csv_s: 'Have many listings? Add them all at once.',
    np_h: 'New post', np_note: 'First, the property details. We fill them in from your text. Then you design the post. The home also goes on Dira Deals, free.',
    fv_h: 'Video', fv_p: 'A short walkthrough, up to 60 seconds. It shows on the listing page.', fv_rec: 'Record', fv_up: 'Upload', fv_att: 'Video added', fv_chg: 'Change', fv_rm: 'Remove', fv_saved: 'On the listing page',
    csv_row: 'Have a lot of listings?', csv_rowS: 'Upload a spreadsheet instead.', csv_go: 'Upload',
    i_again: 'Upload your full list anytime. We add the new ones and update the ones you already have. Nothing is added twice.', i_new: 'New', i_same: 'No changes', i_updP: (a, b) => `Price updated: ${a} → ${b}`, i_upd: 'Details updated',
    i_go: (n, u) => ([n ? `Add ${n}` : '', u ? `update ${u}` : ''].filter(Boolean).join(' and ').replace(/^./, c => c.toUpperCase())) || 'Nothing to add', i_updDone: n => n === 1 ? '1 listing updated' : n + ' listings updated',
    p_keep: 'Save', p_out: 'Share or download', p_kept: 'Saved to My posts', p_view: 'View', p_o1: 'Share to Instagram, WhatsApp or Facebook', p_o1s: 'The caption is copied, ready to paste.', p_o2: 'Save to my phone', p_o2s: 'Adds the image to your photos.', p_o2d: 'Download the image', p_o2ds: 'Saves it to your computer.', p_either: 'Either way, it is also saved in My posts.',
    p_editL: 'Edit listing details', 
    pm_edit: 'Edit post', pm_share: 'Share or download', pm_listing: 'Edit listing details', pm_del: 'Delete post',
    v_pickH: 'Choose a listing', v_show: 'Show on Dira Deals', v_onL: 'On the listing page', v_onLs: 'Buyers see it with the photos.', v_app: 'Only in my app', v_apps: 'Not on Dira Deals.', v_shareAll: 'You can share any video to WhatsApp, Instagram or Facebook, whichever you pick.',
    v_intro: 'This becomes your intro video on your Dira Deals page. It replaces your current one.', v_save: 'Save video', v_stApp: 'Only in your app', v_stIntroR: 'Your page · home page in review', v_noL: 'Add a listing first, then you can add a video to it.',
    tabs: ['Listings', 'Posts', 'Videos'], profile: 'Profile', ddLink: 'Dira Deals',
    v_h: 'My videos', v_p: 'Short videos about your homes, plus one intro about you.', v_inH: 'Intro video', v_inAddH: 'Add a short intro', v_inAddP: 'Your name, your neighborhoods and who you help.', v_inRec: 'Record intro', v_inUpl: 'Upload', v_homeH: 'Home videos', v_homeAdd: 'Add a home video', v_homeAddH: 'Add a home video', v_homeAddP: 'A short walkthrough of one of your listings.', v_homeRec: 'Record home video', v_homeNone: 'No home videos yet. Walk through a listing and show buyers what they will love.', v_noL: 'No home linked', v_inRow: 'Intro video', v_inRowNo: 'Not added yet', v_inRowAdd: 'Add', v_rec: 'Record a video', v_upl: 'Upload from phone',
    v_emH: 'Record your first video', v_none: 'Start with a short intro: your name, the neighborhoods you work in, and who you help.',
    v_tip: 'Intro idea: your name, the neighborhoods you work in, and who you help.', v_cam: 'Allow the camera and microphone to record. You can also upload a video from your phone.',
    v_abt: 'What is it about?', v_me: 'About me', v_lst: 'A listing', v_pick: 'Choose a listing', v_title: 'Title', v_where: 'Where it goes',
    v_w1: 'My page', v_w2: 'The home page', v_w2h: 'We check it first, usually within a day.', v_w3: 'The listing page', v_pub: 'Publish video', v_pubH: 'You can share it to WhatsApp status or Instagram next.',
    v_new: 'New video', v_edit: 'Edit video', v_saveCh: 'Save changes', v_stA: 'Your page and the home page', v_stB: 'Home page: in review', v_stC: 'Your page', v_stR: 'Your page. Not approved for the home page', v_stL: 'The listing page', v_stOff: 'Hidden',
    v_views: n => n === 1 ? '1 view' : n + ' views', v_long: 'Videos can be up to 60 seconds. Trim it on your phone first.', v_big: 'This video is too large. Try a shorter one.',
    v_prep: 'Preparing your video…', v_upping: 'Uploading…', v_live: 'Your video is live', v_liveP: 'It is on your Dira Deals page now.', v_liveH: 'It is on your page now. The home page shows it after a quick check.',
    v_share: 'Share video', v_watch: 'Watch', v_editD: 'Edit details', v_del: 'Delete video', v_delQ: 'Delete this video? It comes off Dira Deals too.', v_hiMe: n => `Hi, I'm ${n}`,
    v_rev: 'Waiting for your review', v_revP: 'Home page requests from agents.', v_ok: 'Approve', v_no: 'Not now', v_flip: 'Flip camera', v_stop: 'Stop', v_start: 'Start recording', v_retake: 'Retake',
    m_search: 'Search address or neighborhood', m_attn: 'Needs attention', m_noPh: 'No photos yet', m_noPost: d => `No post in ${d} days`, m_noPostEver: 'You haven\'t posted this yet', m_none: 'Nothing matches. Try another search.',
    my_h: 'My listings', my_p: 'Your homes on Dira Deals. Buyers find them and contact you directly.', addShort: 'Add', last7: 'Last 7 days', add: 'Add a listing', week: 'Your stats · last 7 days', views: 'Views', calls: 'Calls', wa: 'WhatsApp',
    nListings: n => n === 1 ? '1 listing' : n + ' listings', allAreas: 'All areas', newest: 'Newest first', oldest: 'Oldest first', priceHi: 'Highest price', priceLo: 'Lowest price',
    m_hide: 'Hide from Dira Deals', m_hideSub: 'It stays here, but new posts need it on Dira Deals. Show it again any time.', m_show: 'Show on Dira Deals', m_showSub: 'It goes back on the site as it was.', tagHidden: 'Hidden', hidOk: 'Hidden from Dira Deals', shownOk: 'Showing on Dira Deals again', hm_h: 'Hide me from Dira Deals', hm_p: 'Your listings, your page and your videos come off the site, and you can\'t make new posts while hidden. Switch it off any time and everything comes back as it was.', hm_stOff: 'You are showing on Dira Deals', hm_stOn: 'You are hidden from Dira Deals', hm_q: 'Hide you from Dira Deals?', hm_yes: 'Hide me', hm_on: 'You are hidden from Dira Deals. Your listings and page are not showing.', hm_back: 'Show me again', hm_okOn: 'You are hidden from Dira Deals', hm_okOff: 'You are back on Dira Deals', hm_menu: 'Hidden: you are hidden from Dira Deals', hm_menuSub: 'Tap to show yourself and your listings again.', all: 'All', forSale: 'For sale', forRent: 'For rent', sold: 'Sold', rented: 'Rented', published: 'Published', draft: 'Draft',
    makePost: 'Create post', makeSold: 'Create Sold post', more: 'More options', vc: (v, c) => (v === 1 ? '1 view' : v + ' views') + ' · ' + (c === 1 ? '1 call' : c + ' calls'),
    i_title: 'Add from a spreadsheet', i_h: 'Upload your list', i_p: 'Excel or CSV. On Google Sheets: File, Download, Excel.', i_note: 'Each property becomes a draft. You check it, add photos and publish. Owner details and private notes are left out, and the file isn\'t saved.', i_pick: 'Choose a file', i_reading: 'Reading your list…',
    i_found: n => n === 1 ? '1 listing found' : n + ' listings found', i_left: (n, why) => (n === 1 ? '1 property was skipped: ' : n + ' properties were skipped: ') + why + '.', i_why: { sold: 'sold or under contract', empty: 'not enough details' }, i_create: n => n === 1 ? 'Create 1 draft' : 'Create ' + n + ' drafts', i_other: 'Choose another file',
    i_done: n => n === 1 ? '1 draft created. Add photos and publish.' : n + ' drafts created. Add photos and publish.', i_bad: 'Couldn\'t read this file. Try an Excel or CSV file.', i_none: 'No listings found in this file.',
    i_fromSheet: 'From your spreadsheet', i_dup: 'Already in your listings. Tick it to add it again.', i_need: 'Missing', savedAgo: a => 'Saved ' + a, finish: 'Review and publish', i_tip: 'Next: open each draft, add what\'s missing, then publish. Untick any you don\'t want.', i_needs: { photos: 'photos', price: 'price', rooms: 'rooms', size: 'size', floor: 'floor', city: 'city', hood: 'neighborhood', street: 'street' },
    i_addH: 'Add listings', add_one: 'Single', add_oneP: 'Paste the text or a link, record, or fill in the form.', add_sheet: 'Bulk', add_sheetP: 'Upload an Excel or CSV file. Each property becomes a draft for you to approve.', haveList: 'Have a list? Upload a spreadsheet',
    drafts: n => n === 1 ? '1 draft waiting' : n + ' drafts waiting', cont: 'Continue', draftsH: 'Drafts', none_h: 'No listings yet', none_p: 'Add your first listing to Dira Deals.',
    pasteMany: 'Paste several listings at once', pasteManyP: 'Coming in the next update.',
    added: d => 'Added ' + d, listed: d => 'Listed ' + d, onRequest: 'Price on request', undo: 'Undo', today: 'today', yesterday: 'yesterday', daysAgo: n => n + ' days ago', weeksAgo: n => n === 1 ? '1 week ago' : n + ' weeks ago', monthsAgo: n => n === 1 ? '1 month ago' : n + ' months ago',
    rooms: 'rooms', room1: 'room', sqm: 'm²', floor: 'Floor', ground: 'Entrance level', groundShort: 'entrance', month: '/ month',
    add_h: 'Add a listing', edit_h: 'Edit listing', ai_h: 'Property description', moreCue: 'Photos and details below', optTag: 'Optional', detailsH: 'Details', textH: 'Title and description', aiPh: 'Beautiful 4-room garden apartment in RBS A, Nachal Dolev 21…',
    aiHelp: 'Describe the property, paste a listing or link, or record yourself. We\'ll fill in the form.', nudgeH: 'Add your photo', nudgeP: 'Buyers call agents they can see. Your photo shows on every listing.', nudgeB: 'Add photo', send: 'Fill in the details',
    record: 'Record', stop: 'Done', listening: 'Listening… describe the home', cancelRec: 'Cancel', shot: 'Screenshot', fill: 'Fill in the form', reading: 'Reading your listing…', orForm: 'Or fill in the form yourself below.',
    filled: 'Done. Check the details below.', filledPh: 'Done. Now add photos, then check the details.', aiFail: 'Couldn\'t read it. Try again.', aiNoneImg: 'Couldn\'t find listing details in this image. Try a screenshot of the listing itself.', aiNoneTxt: 'Couldn\'t find listing details in that text. Try pasting the full listing.', aiBlocked: 'That site blocks reading links. Paste the text or add a screenshot.',
    dup: (a, r, p, d) => 'Is this the same home as ' + a + ', ' + r + ', ' + p + ', added ' + d + '?', openThat: 'Open that one', different: 'No, it\'s different',
    photos: 'Photos', photosHelp: 'Hold and drag to reorder.', main: 'Main', shotHelp: 'Screenshots are only read by the AI. Photos go on the listing.', uploading: 'Uploading…', addPhotos: 'Add photos',
    type: 'Type', price: 'Price', roomsL: 'Rooms', roomsHelp: 'The living room counts as a room.', floorHelp: 'Floor 0 is the entrance level.', size: 'Size (m²)', floorL: 'Floor', area: 'Neighborhood', city: 'City', street: 'Street', houseNo: 'Number', houseNoHelp: 'Leave the number empty to hide it.', sHome: 'The home', sLoc: 'Location', headline: 'Title', md_more: 'Show more details', md_less: 'Show less', md_h: 'More details', md_sub: 'Entry date, condition, balcony, arnona and more', md_p: 'Filled-in details show on your Dira Deals listing. Leave out what you don\'t know.', md_entry: 'Entry', md_cond: 'Condition', md_conds: { new: 'New from the developer', renovated: 'Renovated', good: 'Well kept', needs_work: 'Needs work' }, md_balc: 'Balcony (m²)', md_gard: 'Garden (m²)', md_air: 'Air directions', md_dirs: { n: 'North', e: 'East', s: 'South', w: 'West' }, md_ptype: 'Parking type', md_ptypes: { private: 'Private', underground: 'Underground', street: 'Street', shared: 'Shared' }, md_arn: 'Arnona (2 months)', md_vaad: "Va'ad bayit (month)", v_lang: 'Spoken in', v_langs: ['English', 'Hebrew', 'Both'], v_langP: 'Shown as a small label on the video on Dira Deals.', d_prev: 'Preview on Dira Deals', d_note: 'Changes show on Dira Deals as soon as you save. Posts you already shared don\'t change.', d_live: 'Live on Dira Deals', d_create: 'Create', pg_h: 'Show this listing on Dira Deals to make posts', pg_p: 'This listing is hidden from Dira Deals.', pg_btn: 'Show it on Dira Deals', pg_meH: 'Show yourself on Dira Deals to make posts', pg_meP: 'Your page and listings are hidden from Dira Deals.', pg_meBtn: 'Show me on Dira Deals', pg_back: 'Back to my listings', pg_why: 'Dira Studio is free because your listings are on Dira Deals. Posts you already made stay saved.', moreH: 'Property features', moreP: 'Like a safe room or storage, plus a description.', headlineHelp: 'One short line buyers see first. Up to 60 characters.', headlinePh: 'Nachal Dolev garden apartment with parking', descHelp: 'More about the home. Shows on the listing page and in your post caption.', priceHide: 'Hide price', priceHideHelp: 'Buyers see "Price on request".', parkingL: 'Parking', none: 'None',
    features: 'Features', desc: 'Description', publish: 'Publish to Dira Deals', saveChanges: 'Save changes', publishHelp: 'Next, create a post for social media.', exclL: 'Mark as exclusive', exclHelp: 'You are the only agent selling this home. Buyers see an Exclusive tag.',
    savedDraft: 'Saved as a draft', saving: 'Saving…', saved: 'Saved', need: 'Fill in the fields marked in red.', e_price: 'Add the price', e_rooms: 'Add the rooms', e_size: 'Add the size', e_floor: 'Add the floor', e_city: 'Choose the city', e_hood: 'Choose the neighborhood', e_street: 'Add the street', e_photos: 'Add at least one photo',
    choose: 'Choose', ptypes: { flat: 'Apartment', garden: 'Garden apartment', penthouse: 'Penthouse', duplex: 'Duplex', cottage: 'Cottage', semi: 'Semi-detached', house: 'House' },
    feats: { exclusive: 'Exclusive', ready_now: 'Immediate entry', renovated: 'Renovated', sukkah_balcony: 'Sukkah balcony', safe_room: 'Safe room', storage: 'Storage room', shabbat_elevator: 'Shabbat elevator', elevator: 'Elevator', garden: 'Garden', balcony: 'Balcony', view: 'View', ac: 'Air conditioning', accessible: 'Accessible', furnished: 'Furnished' },
    live_h: 'Your listing is live', live_p: 'Buyers can see your listing on Dira Deals and contact you directly.', updated_h: 'Changes saved', updated_p: 'Your listing on Dira Deals is up to date.',
    view: 'View on Dira Deals', copy: 'Copy link', copied: 'Link copied', postQ: 'Want a post for Instagram, Facebook or WhatsApp?', another: 'Add another listing', back: 'Back to my listings',
    soonSite: 'This listing is not on the Dira Deals website yet. Publish it to show it there.',
    m_edit: 'Edit listing', m_post: 'Create post', m_postSub: 'For Instagram, Facebook or WhatsApp', onDD: 'Now on Dira Deals', onDDView: 'View', m_view: 'View on Dira Deals', m_copy: 'Copy link', m_sold: 'Mark as \'Sold\'', m_rented: 'Mark as \'Rented\'', m_activeSale: 'Mark as \'For Sale\' again', m_activeRent: 'Mark as \'For Rent\' again', m_activeSub: 'Removes the Sold tag', m_activeSubRent: 'Removes the Rented tag', m_del: 'Delete listing', cancel: 'Cancel',
    delQ: 'Delete this listing? It comes off Dira Deals and can\'t be undone.', del: 'Delete', deleted: 'Listing deleted', markedSold: 'Marked as sold', markedRented: 'Marked as rented', markedActive: 'For sale again', markedActiveRent: 'For rent again',
    p_hintPhoto: 'Hold to move, pinch to zoom', p_hintSt: 'Drag to move, pinch to resize', p_title: 'Create post', p_post: 'Post', p_story: 'Story', p_style: 'Style', p_framed: 'Framed', p_full: 'Full photo', p_fade: 'Fade', p_addPhoto: 'Add photo', p_photosHelp: 'Choose up to 4 photos.', p_alsoListing: 'Add the extra photos to the listing', p_moveHint: 'Hold a photo to move it. Pinch to zoom.', p_moveHintSt: 'Drag the sticker to move it, pinch to resize. Drop it on the bin to remove it.', p_sticker: 'Sticker', p_stickers: 'Stickers', p_none: 'None', p_bg: 'Background', p_tag: 'Tag color', p_font: 'Font', p_fonts: ['Modern', 'Round', 'Strong', 'Classic'], p_translate: 'Translate the headline', p_caption: 'Caption', p_saveImg: 'Save image', p_working: 'One moment…', p_needPhoto: 'Choose at least one photo.', p_capCopied: 'Caption copied. To keep the image, tap "Save Image".', p_savedCap: 'Image saved. Caption copied.', p_saved: 'Image saved', p_shareSave: 'Share', p_download: 'Download image', p_tapSave: 'Tap "Save Image" to add it to your photos.', p_ready: 'Your image is ready.', p_delete: 'Delete post', p_custom: 'Custom color', p_delQ: 'Delete this post? The listing stays.',
    posts_h: 'My posts', posts_p: 'Your saved posts and stories, ready to share anywhere or download.', ps_emH: 'Create your first post', posts_soon: 'Pick a listing and we turn it into a post and story for social media.', untitled: 'New listing', openMaker: 'Open the card maker',
    prof_h: 'Profile', pageH: 'Your Dira Deals page', pageP: 'Add this link to your Instagram, Facebook and WhatsApp profiles.', username: 'Username', youH: 'You', edit: 'Edit', settingsH: 'Settings', viewPage: 'Open page', share: 'Share', editDetails: 'Edit profile', proT: 'PRO', myPageH: 'Your page', myPageP: 'What buyers see on your Dira Deals page.', aboutEn: 'About you in English', aboutHe: 'About you in Hebrew', aboutPh: 'Where you work, who you help, how long you have been doing it.', aboutHelp: 'Shown on your page with Pro.', langsL: 'Languages you speak', waL: 'WhatsApp number', waHelp: 'Only if it is different from your phone.', langNames: { en: 'English', he: 'Hebrew', fr: 'French', ru: 'Russian', es: 'Spanish', am: 'Amharic' }, lang: 'Language', signout: 'Sign out', pageSoon: 'Your page goes live with the Dira Deals website.',
    err: 'Something went wrong. Try again.', offline: 'No connection. Your changes will be saved when you\'re back online.', micNo: 'Microphone not available on this browser.'
  },
  he: {
    by: 'by DIRA DEALS', signup_h: 'הנכסים שלכם, איפה שקונים מקומיים מחפשים.', signup_p: 'בחינם לסוכנים. קונים פונים אליכם ישירות, וכל נכס הופך לפוסט במיתוג שלכם.',
    founding: 'סוכנים מייסדים מקבלים Pro בחינם', google: 'המשך עם Google', email: 'המשך עם אימייל', emailPh: 'האימייל שלכם', sendLink: 'שליחת קישור כניסה',
    nopw: 'אין צורך בסיסמה. נשלח לכם קישור כניסה.', gnote: 'אין צורך בסיסמה. היכנסו עם חשבון Google שבטלפון.', tooMany: 'יותר מדי ניסיונות. חכו כמה דקות ונסו שוב.', badCode: 'הקוד לא עבד. בדקו אותו או שלחו קוד חדש.', terms: 'בהמשך אתם מסכימים לתנאי השימוש ולמדיניות הפרטיות.',
    sent_h: 'בדקו את האימייל', sent_p: 'שלחנו קישור כניסה אל {e}. פתחו אותו בטלפון הזה כדי להמשיך.', codePh: 'קוד בן 6 ספרות', useCode: 'קיבלתם קוד? הזינו אותו כאן.', verify: 'כניסה', resend: 'שליחה שוב', otherEmail: 'אימייל אחר',
    det_h: 'הפרטים שלכם', det_p: 'אלה מופיעים בנכסים שלכם ובעמוד שלכם ב-Dira Deals.', prev: 'ככה קונים רואים אתכם', prevsub: 'בכל נכס ובעמוד שלכם.',
    addPhoto: 'הוספת תמונה', changePhoto: 'החלפת תמונה', name: 'שם מלא', phone: 'טלפון', phoneHelp: 'קונים מתקשרים ושולחים וואטסאפ למספר הזה.', cropH: 'הזיזו והגדילו את התמונה', done: 'סיום',
    office: 'חברה', officeHelp: 'שם המשרד או העסק שלכם.', needOffice: 'הוסיפו את שם החברה.', optional: 'לא חובה', required: 'חובה', lic: 'מספר רישיון תיווך', verified: 'מאומת', licHelp: "נדרש כדי להציג את הנכסים שלכם ב-Dira Deals. אנחנו בודקים מול פנקס המתווכים של משרד המשפטים.", licReq: "הוסיפו את מספר רישיון התיווך שלכם.", licBad: "מספר רישיון מכיל ספרות בלבד.", licChecking: "בודקים מול הרשימה הממשלתית…", licNotFound: "לא מצאנו את {n} בפנקס המתווכים של משרד המשפטים. בדקו את המספר ברישיון שלכם.", licErr: "לא הצלחנו לבדוק כרגע. נסו שוב בעוד דקה.", licMistake: "חושבים שזו טעות? צרו קשר עם Dira Deals", licOk: "מתווך מורשה. נמצא בפנקס המתווכים של משרד המשפטים בשם", licYouH: "זה אתם?", licYouP: "רישיון {n} רשום על שם:", licActive: "רישיון בתוקף", licYouNote: "מספר הרישיון והשם הזה מופיעים בעמוד שלכם ב-Dira Deals, כך שקונים וסוכנים אחרים יכולים לראות אותם.", licYes: "כן, זה אני", licNo: "לא, לתקן את המספר", officePh: "לדוגמה: לוין נדל״ן", plH: "קישור בפוסטים", plPro: "אפשרויות פרו חינם לסוכנים מייסדים.", plNo: "בלי קישור", plChange: "שינוי", plDD: "עמוד ה-Dira Deals שלי", plWeb: "האתר שלי", plNone: "בלי", plHelp: "מופיע מתחת למספר הטלפון בכל פוסט וסטורי.", plWebPh: "yourwebsite.co.il", plWebBad: "הוסיפו את כתובת האתר שלכם.", adminH: "ניהול", adminRow: "ניהול", adminP: "דברים שדורשים את תשומת הלב שלכם. נקודה אדומה על התמונה שלכם אומרת שמשהו חדש נכנס.", adminNone: "אין כרגע שום דבר שדורש טיפול.", flagsH: "התראות", reportsH: "נכסים שדווחו", agentsH: "כל הסוכנים", agentsP: "פתחו סוכן כדי להסתיר אחד מהנכסים שלו מ-Dira Deals, או להשעות את החשבון שלו.", agentsQ: "שם, חברה או מספר רישיון", fDup: "השתמש ברישיון {l}, שכבר אושר על ידי {o}.", fDupDo: "שני חשבונות עם רישיון אחד. צרו קשר עם שניהם ובדקו מי האמיתי. השעו את השני.", fName: "בדיקת השם לא ברורה. רישיון {l} רשום על שם:", fNameDo: "בדקו שזה אותו אדם (כינוי או שם נישואין זה בסדר). אם לא, השעו.", fFine: "נראה תקין", dismiss: "התעלמות", suspend: "השעיית הסוכן", unsuspend: "ביטול ההשעיה", suspended: "מושעה", suspP: "כל הנכסים שלו נעלמים מ-Dira Deals והוא לא יכול לפרסם. אפשר לבטל בכל זמן.", rReasons: {"sold": "כבר נמכר או הושכר", "wrong": "מחיר או פרטים שגויים", "fake": "נראה מזויף או הונאה", "inappropriate": "תמונות או טקסט לא הולמים", "other": "משהו אחר"}, rDo: "בדקו את הנכס. אם הדיווח נכון, הסתירו אותו ועדכנו את הסוכן.", hideL: "הסתרת הנכס", showL: "הצגה מחדש", hiddenBy: "הוסתר על ידכם", openL: "פתיחה", cWa: "וואטסאפ", cCall: "שיחה", cMail: "מייל", licensed: "מורשה", notLicensed: "עדיין בלי רישיון", adNL: "{n} נכסים", hiddenNote: "הוסתר על ידי Dira Deals", suspNote: "החשבון שלכם מושעה, ולכן הנכסים לא מופיעים ב-Dira Deals. צרו קשר עם Dira Deals.", fromSiteH: "פרסמו נכס ב-Dira Deals", fromSiteP: "התחברו ל-Dira Studio, האפליקציה החינמית של Dira Deals שבה סוכנים מוסיפים נכסים ויוצרים פוסטים.", backDD: "חזרה ל-Dira Deals", logo: 'לוגו החברה', logoHelp: 'מופיע בפוסטים ליד השם שלכם. PNG עם רקע שקוף נראה הכי טוב.', logoAdd: 'הוספת לוגו', logoChange: 'החלפה', remove: 'הסרה',
    addr: 'שם המשתמש שלכם ב-Dira Deals', addrHelp: 'השם המלא עובד הכי טוב, כמו yossi-gorin.', yourPage: 'העמוד שלכם:', available: 'פנוי', taken: 'תפוס. נסו אחר.', badSlug: '3 עד 30 אותיות באנגלית, ספרות או מקפים.', create: 'המשך', save: 'שמירה',
    needName: 'הוסיפו את השם שלכם.', needPhone: 'הוסיפו טלפון שקונים יכולים להתקשר אליו.',
    c_h: 'יצירה', c_l: 'נכס', c_ls: 'נכס למכירה או להשכרה, מתפרסם ב-Dira Deals.', c_p: 'פוסט', c_ps: 'תמונה ממותגת של אחד הנכסים שלכם, לאינסטגרם, לפייסבוק או לוואטסאפ.', c_v: 'סרטון', c_vs: 'עד 60 שניות עליכם או על נכס, לעמוד שלכם ולרשתות.',
    em_h: 'הוסיפו את הנכס הראשון', em_p: 'הדביקו את הטקסט מהמודעה או הקליטו אותו. אנחנו ממלאים את הטופס.', csv: 'העלאת גיליון', csv_s: 'יש לכם הרבה נכסים? הוסיפו את כולם בבת אחת.',
    np_h: 'פוסט חדש', np_note: 'קודם פרטי הנכס. אנחנו ממלאים אותם מהטקסט שלכם. אחר כך מעצבים את הפוסט. הנכס מופיע גם ב-Dira Deals, בחינם.',
    fv_h: 'סרטון', fv_p: 'סיור קצר, עד 60 שניות. מופיע בעמוד הנכס.', fv_rec: 'צילום', fv_up: 'העלאה', fv_att: 'הסרטון נוסף', fv_chg: 'החלפה', fv_rm: 'הסרה', fv_saved: 'בעמוד הנכס',
    csv_row: 'יש לכם הרבה נכסים?', csv_rowS: 'העלו גיליון במקום.', csv_go: 'העלאה',
    i_again: 'אפשר להעלות את הרשימה המלאה בכל פעם. אנחנו מוסיפים את החדשים ומעדכנים את מה שכבר קיים. שום דבר לא נוסף פעמיים.', i_new: 'חדש', i_same: 'ללא שינוי', i_updP: (a, b) => `המחיר עודכן: ${a} ← ${b}`, i_upd: 'הפרטים עודכנו',
    i_go: (n, u) => [n ? `הוספת ${n}` : '', u ? `עדכון ${u}` : ''].filter(Boolean).join(' ו') || 'אין מה להוסיף', i_updDone: n => n === 1 ? 'נכס אחד עודכן' : n + ' נכסים עודכנו',
    p_keep: 'שמירה', p_out: 'שיתוף או הורדה', p_kept: 'נשמר בפוסטים שלי', p_view: 'לצפייה', p_o1: 'שיתוף לאינסטגרם, וואטסאפ או פייסבוק', p_o1s: 'הכיתוב מועתק ומוכן להדבקה.', p_o2: 'שמירה בטלפון', p_o2s: 'התמונה נוספת לתמונות שלכם.', p_o2d: 'הורדת התמונה', p_o2ds: 'נשמרת במחשב שלכם.', p_either: 'בכל מקרה, הפוסט נשמר גם בפוסטים שלי.',
    p_editL: 'עריכת פרטי הנכס', 
    pm_edit: 'עריכת הפוסט', pm_share: 'שיתוף או הורדה', pm_listing: 'עריכת פרטי הנכס', pm_del: 'מחיקת הפוסט',
    v_pickH: 'בחירת נכס', v_show: 'הצגה ב-Dira Deals', v_onL: 'בעמוד הנכס', v_onLs: 'קונים רואים אותו יחד עם התמונות.', v_app: 'רק באפליקציה שלי', v_apps: 'לא מופיע ב-Dira Deals.', v_shareAll: 'כל סרטון אפשר לשתף בוואטסאפ, באינסטגרם או בפייסבוק, איפה שתבחרו.',
    v_intro: 'זה יהיה סרטון ההיכרות שלכם בעמוד שלכם ב-Dira Deals. הוא מחליף את הנוכחי.', v_save: 'שמירת הסרטון', v_stApp: 'רק באפליקציה שלכם', v_stIntroR: 'העמוד שלכם · דף הבית בבדיקה', v_noL: 'קודם הוסיפו נכס, ואז אפשר להוסיף לו סרטון.',
    tabs: ['נכסים', 'פוסטים', 'סרטונים'], profile: 'פרופיל', ddLink: 'Dira Deals',
    v_h: 'הסרטונים שלי', v_p: 'סרטונים קצרים על הנכסים שלכם, וסרטון היכרות אחד עליכם.', v_inH: 'סרטון היכרות', v_inAddH: 'הוסיפו היכרות קצרה', v_inAddP: 'השם שלכם, השכונות שלכם ובמי אתם עוזרים.', v_inRec: 'צילום היכרות', v_inUpl: 'העלאה', v_homeH: 'סרטוני נכסים', v_homeAdd: 'הוספת סרטון נכס', v_homeAddH: 'הוסיפו סרטון נכס', v_homeAddP: 'סיור קצר באחד הנכסים שלכם.', v_homeRec: 'צילום סרטון נכס', v_homeNone: 'עוד אין סרטוני נכסים. עברו בנכס והראו לקונים מה הם יאהבו.', v_noL: 'לא מקושר לנכס', v_inRow: 'סרטון היכרות', v_inRowNo: 'עוד לא נוסף', v_inRowAdd: 'הוספה', v_rec: 'צילום סרטון', v_upl: 'העלאה מהטלפון',
    v_emH: 'צלמו את הסרטון הראשון', v_none: 'התחילו בהיכרות קצרה: השם שלכם, השכונות שאתם עובדים בהן, ובמי אתם עוזרים.',
    v_tip: 'רעיון להיכרות: השם שלכם, השכונות שאתם עובדים בהן, ובמי אתם עוזרים.', v_cam: 'אשרו גישה למצלמה ולמיקרופון כדי לצלם. אפשר גם להעלות סרטון מהטלפון.',
    v_abt: 'על מה הסרטון?', v_me: 'עליי', v_lst: 'נכס', v_pick: 'בחרו נכס', v_title: 'כותרת', v_where: 'איפה הוא יופיע',
    v_w1: 'העמוד שלי', v_w2: 'דף הבית', v_w2h: 'אנחנו בודקים אותו קודם, בדרך כלל תוך יום.', v_w3: 'עמוד הנכס', v_pub: 'פרסום הסרטון', v_pubH: 'בשלב הבא אפשר לשתף אותו בסטטוס בוואטסאפ או באינסטגרם.',
    v_new: 'סרטון חדש', v_edit: 'עריכת סרטון', v_saveCh: 'שמירת השינויים', v_stA: 'העמוד שלכם ודף הבית', v_stB: 'דף הבית: בבדיקה', v_stC: 'העמוד שלכם', v_stR: 'העמוד שלכם. לא אושר לדף הבית', v_stL: 'עמוד הנכס', v_stOff: 'מוסתר',
    v_views: n => n === 1 ? 'צפייה אחת' : n + ' צפיות', v_long: 'סרטון יכול להיות עד 60 שניות. קצרו אותו בטלפון קודם.', v_big: 'הסרטון גדול מדי. נסו סרטון קצר יותר.',
    v_prep: 'מכינים את הסרטון…', v_upping: 'מעלים…', v_live: 'הסרטון באוויר', v_liveP: 'הוא כבר בעמוד שלכם ב-Dira Deals.', v_liveH: 'הוא כבר בעמוד שלכם. דף הבית יציג אותו אחרי בדיקה קצרה.',
    v_share: 'שיתוף הסרטון', v_watch: 'צפייה', v_editD: 'עריכת פרטים', v_del: 'מחיקת הסרטון', v_delQ: 'למחוק את הסרטון? הוא יוסר גם מ-Dira Deals.', v_hiMe: n => `היי, אני ${n}`,
    v_rev: 'ממתינים לבדיקה שלך', v_revP: 'בקשות של מתווכים להופיע בדף הבית.', v_ok: 'אישור', v_no: 'לא עכשיו', v_flip: 'החלפת מצלמה', v_stop: 'עצירה', v_start: 'התחלת צילום', v_retake: 'צילום מחדש',
    m_search: 'חיפוש כתובת או שכונה', m_attn: 'דורשים טיפול', m_noPh: 'עדיין אין תמונות', m_noPost: d => `אין פוסט כבר ${d} יום`, m_noPostEver: 'עוד לא פרסמתם פוסט לנכס הזה', m_none: 'לא נמצא. נסו חיפוש אחר.',
    my_h: 'הנכסים שלי', my_p: 'הנכסים שלכם ב-Dira Deals. קונים מוצאים אותם ופונים אליכם ישירות.', addShort: 'הוספה', last7: '7 ימים אחרונים', add: 'הוספת נכס', week: 'הנתונים שלכם · 7 הימים האחרונים', views: 'צפיות', calls: 'שיחות', wa: 'וואטסאפ',
    nListings: n => n === 1 ? 'נכס אחד' : n + ' נכסים', allAreas: 'כל האזורים', newest: 'החדשים קודם', oldest: 'הישנים קודם', priceHi: 'המחיר הגבוה', priceLo: 'המחיר הנמוך',
    m_hide: 'הסתרה מ-Dira Deals', m_hideSub: 'הנכס נשאר כאן, אבל פוסטים חדשים דורשים שיופיע ב-Dira Deals. אפשר להציג שוב בכל זמן.', m_show: 'הצגה ב-Dira Deals', m_showSub: 'הנכס חוזר לאתר כמו שהיה.', tagHidden: 'מוסתר', hidOk: 'הוסתר מ-Dira Deals', shownOk: 'מוצג שוב ב-Dira Deals', hm_h: 'להסתיר אותי מ-Dira Deals', hm_p: 'הנכסים, העמוד והסרטונים שלכם יורדים מהאתר, ובזמן ההסתרה אי אפשר ליצור פוסטים חדשים. מכבים את המתג בכל זמן, והכל חוזר כמו שהיה.', hm_stOff: 'אתם מוצגים ב-Dira Deals', hm_stOn: 'אתם מוסתרים מ-Dira Deals', hm_q: 'להסתיר אתכם מ-Dira Deals?', hm_yes: 'הסתרה', hm_on: 'אתם מוסתרים מ-Dira Deals. הנכסים והעמוד שלכם לא מוצגים.', hm_back: 'החזרה לאתר', hm_okOn: 'אתם מוסתרים מ-Dira Deals', hm_okOff: 'חזרתם ל-Dira Deals', hm_menu: 'מוסתר: אתם מוסתרים מ-Dira Deals', hm_menuSub: 'לחצו כדי להחזיר אתכם ואת הנכסים לאתר.', all: 'הכל', forSale: 'למכירה', forRent: 'להשכרה', sold: 'נמכר', rented: 'הושכר', published: 'פורסם', draft: 'טיוטה',
    makePost: 'יצירת פוסט', makeSold: 'יצירת פוסט "נמכר"', more: 'אפשרויות נוספות', vc: (v, c) => (v === 1 ? 'צפייה אחת' : v + ' צפיות') + ' · ' + (c === 1 ? 'שיחה אחת' : c + ' שיחות'),
    i_title: 'הוספה מגיליון', i_h: 'העלו את הרשימה שלכם', i_p: 'Excel או CSV. ב-Google Sheets: קובץ, הורדה, Excel.', i_note: 'כל נכס הופך לטיוטה. אתם בודקים, מוסיפים תמונות ומפרסמים. פרטי בעלים והערות פרטיות לא נכללים, והקובץ לא נשמר.', i_pick: 'בחירת קובץ', i_reading: 'קוראים את הרשימה…',
    i_found: n => n === 1 ? 'נמצא נכס אחד' : 'נמצאו ' + n + ' נכסים', i_left: (n, why) => (n === 1 ? 'נכס אחד לא נכלל: ' : n + ' נכסים לא נכללו: ') + why + '.', i_why: { sold: 'נמכרו או בתהליך חתימה', empty: 'אין מספיק פרטים' }, i_create: n => n === 1 ? 'יצירת טיוטה אחת' : 'יצירת ' + n + ' טיוטות', i_other: 'בחירת קובץ אחר',
    i_done: n => n === 1 ? 'נוצרה טיוטה אחת. הוסיפו תמונות ופרסמו.' : 'נוצרו ' + n + ' טיוטות. הוסיפו תמונות ופרסמו.', i_bad: 'לא הצלחנו לקרוא את הקובץ. נסו קובץ Excel או CSV.', i_none: 'לא נמצאו נכסים בקובץ.',
    i_fromSheet: 'מהגיליון שלכם', i_dup: 'כבר קיים בנכסים שלכם. סמנו כדי להוסיף שוב.', i_need: 'חסר', savedAgo: a => 'נשמר ' + a, finish: 'בדיקה ופרסום', i_tip: 'השלב הבא: פותחים כל טיוטה, משלימים את מה שחסר ומפרסמים. הורידו את הסימון מנכס שלא תרצו להוסיף.', i_needs: { photos: 'תמונות', price: 'מחיר', rooms: 'חדרים', size: 'גודל', floor: 'קומה', city: 'עיר', hood: 'שכונה', street: 'רחוב' },
    i_addH: 'הוספת נכסים', add_one: 'נכס בודד', add_oneP: 'הדביקו טקסט או קישור, הקליטו, או מלאו את הטופס.', add_sheet: 'העלאה מרובה', add_sheetP: 'העלו קובץ Excel או CSV. כל נכס הופך לטיוטה שתאשרו.', haveList: 'יש לכם רשימה? העלו גיליון',
    drafts: n => n === 1 ? 'טיוטה אחת מחכה' : n + ' טיוטות מחכות', cont: 'המשך', draftsH: 'טיוטות', none_h: 'עדיין אין נכסים', none_p: 'הוסיפו את הנכס הראשון שלכם ל-Dira Deals.',
    pasteMany: 'הדבקת כמה נכסים בבת אחת', pasteManyP: 'מגיע בעדכון הבא.',
    added: d => 'נוסף ' + d, listed: d => 'פורסם ' + d, onRequest: 'מחיר לפי בקשה', undo: 'ביטול', today: 'היום', yesterday: 'אתמול', daysAgo: n => 'לפני ' + n + ' ימים', weeksAgo: n => n === 1 ? 'לפני שבוע' : n === 2 ? 'לפני שבועיים' : 'לפני ' + n + ' שבועות', monthsAgo: n => n === 1 ? 'לפני חודש' : 'לפני ' + n + ' חודשים',
    rooms: 'חדרים', room1: 'חדר', sqm: 'מ״ר', floor: 'קומה', ground: 'קומת כניסה', groundShort: 'כניסה', month: 'לחודש',
    add_h: 'הוספת נכס', edit_h: 'עריכת הנכס', ai_h: 'תיאור הנכס', moreCue: 'תמונות ופרטים למטה', optTag: 'לא חובה', detailsH: 'פרטים', textH: 'כותרת ותיאור', aiPh: 'דירת גן מהממת 4 חדרים ברמב״ש א׳, נחל דולב 21…',
    aiHelp: 'תארו את הנכס, הדביקו מודעה או קישור, או הקליטו את עצמכם. אנחנו נמלא את הטופס.', nudgeH: 'הוסיפו תמונה שלכם', nudgeP: 'קונים מתקשרים לסוכנים שהם רואים. התמונה שלכם מופיעה בכל נכס.', nudgeB: 'הוספת תמונה', send: 'מילוי הפרטים',
    record: 'הקלטה', stop: 'סיום', listening: 'מקשיבים… תארו את הנכס', cancelRec: 'ביטול', shot: 'צילום מסך', fill: 'מילוי הטופס', reading: 'קוראים את המודעה…', orForm: 'או מלאו את הטופס בעצמכם למטה.',
    filled: 'מוכן. בדקו את הפרטים למטה.', filledPh: 'מוכן. עכשיו הוסיפו תמונות, ואז בדקו את הפרטים.', aiFail: 'לא הצלחנו לקרוא. נסו שוב.', aiNoneImg: 'לא מצאנו פרטי נכס בתמונה הזו. נסו צילום מסך של המודעה עצמה.', aiNoneTxt: 'לא מצאנו פרטי נכס בטקסט. נסו להדביק את כל המודעה.', aiBlocked: 'האתר הזה חוסם קריאת קישורים. הדביקו את הטקסט או הוסיפו צילום מסך.',
    dup: (a, r, p, d) => 'האם זה אותו נכס כמו ' + a + ', ' + r + ', ' + p + ', שנוסף ' + d + '?', openThat: 'לפתיחת הנכס', different: 'לא, זה נכס אחר',
    photos: 'תמונות', photosHelp: 'לחצו ארוכה וגררו כדי לשנות סדר.', main: 'ראשית', shotHelp: 'צילומי מסך נקראים רק על ידי ה-AI. התמונות עולות לנכס.', uploading: 'מעלים…', addPhotos: 'הוספת תמונות',
    type: 'סוג', price: 'מחיר', floorHelp: 'קומה 0 היא קומת הכניסה.', roomsL: 'חדרים', size: 'שטח (מ״ר)', floorL: 'קומה', area: 'שכונה', city: 'עיר', street: 'רחוב', houseNo: 'מספר', houseNoHelp: 'השאירו ריק כדי להסתיר את המספר.', sHome: 'הנכס', sLoc: 'מיקום', headline: 'כותרת', md_more: 'הצגת פרטים נוספים', md_less: 'הצגת פחות', md_h: 'פרטים נוספים', md_sub: 'תאריך כניסה, מצב, מרפסת, ארנונה ועוד', md_p: 'פרטים שתמלאו יופיעו בנכס ב-Dira Deals. מה שלא ידוע, אפשר לדלג.', md_entry: 'כניסה', md_cond: 'מצב', md_conds: { new: 'חדש מקבלן', renovated: 'משופץ', good: 'שמור', needs_work: 'דורש שיפוץ' }, md_balc: 'מרפסת (מ״ר)', md_gard: 'גינה (מ״ר)', md_air: 'כיווני אוויר', md_dirs: { n: 'צפון', e: 'מזרח', s: 'דרום', w: 'מערב' }, md_ptype: 'סוג חניה', md_ptypes: { private: 'פרטית', underground: 'תת-קרקעית', street: 'ברחוב', shared: 'משותפת' }, md_arn: 'ארנונה לחודשיים', md_vaad: 'ועד בית לחודש', v_lang: 'שפת הסרטון', v_langs: ['אנגלית', 'עברית', 'שתיהן'], v_langP: 'מופיע כתווית קטנה על הסרטון ב-Dira Deals.', d_prev: 'תצוגה ב-Dira Deals', d_note: 'השינויים מופיעים ב-Dira Deals מיד כששומרים. פוסטים ששיתפתם כבר לא משתנים.', d_live: 'באוויר ב-Dira Deals', d_create: 'יצירה', pg_h: 'כדי ליצור פוסטים, הציגו את הנכס ב-Dira Deals', pg_p: 'הנכס הזה מוסתר מ-Dira Deals.', pg_btn: 'הצגה ב-Dira Deals', pg_meH: 'כדי ליצור פוסטים, הציגו את עצמכם ב-Dira Deals', pg_meP: 'העמוד והנכסים שלכם מוסתרים מ-Dira Deals.', pg_meBtn: 'הצגה שלי ב-Dira Deals', pg_back: 'חזרה לנכסים שלי', pg_why: 'Dira Studio חינמי כי הנכסים שלכם מופיעים ב-Dira Deals. פוסטים שכבר יצרתם נשמרים.', moreH: 'מאפייני הנכס', moreP: 'כמו ממ״ד או מחסן, ותיאור.', headlineHelp: 'שורה קצרה שקונים רואים קודם. עד 60 תווים.', headlinePh: 'דירת גן בנחל דולב עם חניה', descHelp: 'עוד על הנכס. מופיע בעמוד הנכס ובטקסט של הפוסט.', priceHide: 'הסתרת המחיר', priceHideHelp: 'קונים רואים "מחיר לפי בקשה".', parkingL: 'חניה', none: 'אין',
    features: 'מאפיינים', desc: 'תיאור', publish: 'פרסום ב-Dira Deals', saveChanges: 'שמירת השינויים', publishHelp: 'בשלב הבא: יצירת פוסט לרשתות החברתיות.', exclL: 'סימון כנכס בבלעדיות', exclHelp: 'רק אתם משווקים את הנכס הזה. קונים יראו תגית בלעדיות.',
    savedDraft: 'נשמר כטיוטה', saving: 'שומרים…', saved: 'נשמר', need: 'מלאו את השדות שמסומנים באדום.', e_price: 'הוסיפו מחיר', e_rooms: 'הוסיפו מספר חדרים', e_size: 'הוסיפו שטח', e_floor: 'הוסיפו קומה', e_city: 'בחרו עיר', e_hood: 'בחרו שכונה', e_street: 'הוסיפו רחוב', e_photos: 'הוסיפו לפחות תמונה אחת',
    choose: 'בחירה', ptypes: { flat: 'דירה', garden: 'דירת גן', penthouse: 'פנטהאוז', duplex: 'דופלקס', cottage: 'קוטג׳', semi: 'דו־משפחתי', house: 'בית' },
    feats: { exclusive: 'בלעדיות', ready_now: 'כניסה מיידית', renovated: 'משופצת', sukkah_balcony: 'מרפסת סוכה', safe_room: 'ממ״ד', storage: 'מחסן', shabbat_elevator: 'מעלית שבת', elevator: 'מעלית', garden: 'גינה', balcony: 'מרפסת', view: 'נוף', ac: 'מיזוג', accessible: 'נגישה', furnished: 'מרוהטת' },
    live_h: 'הנכס שלכם באוויר', live_p: 'קונים יכולים לראות את הנכס ב-Dira Deals ולפנות אליכם ישירות.', updated_h: 'השינויים נשמרו', updated_p: 'הנכס שלכם ב-Dira Deals מעודכן.',
    view: 'צפייה ב-Dira Deals', copy: 'העתקת קישור', copied: 'הקישור הועתק', postQ: 'רוצים פוסט לאינסטגרם, לפייסבוק או לוואטסאפ?', another: 'הוספת נכס נוסף', back: 'חזרה לנכסים שלי',
    soonSite: 'אתר Dira Deals נפתח בקרוב. הנכס שמור ויופיע שם.',
    m_edit: 'עריכת הנכס', m_post: 'יצירת פוסט', m_postSub: 'לאינסטגרם, לפייסבוק או לוואטסאפ', onDD: 'עכשיו ב-Dira Deals', onDDView: 'צפייה', m_view: 'צפייה ב-Dira Deals', m_copy: 'העתקת קישור', m_sold: 'סימון כ"נמכר"', m_rented: 'סימון כ"הושכר"', m_activeSale: 'סימון כ"למכירה"', m_activeRent: 'סימון כ"להשכרה"', m_activeSub: 'מסיר את תג הנמכר', m_activeSubRent: 'מסיר את תג ההושכר', m_del: 'מחיקת הנכס', cancel: 'ביטול',
    delQ: 'למחוק את הנכס? הוא יורד מ-Dira Deals ואי אפשר לבטל.', del: 'מחיקה', deleted: 'הנכס נמחק', markedSold: 'סומן כנמכר', markedRented: 'סומן כהושכר', markedActive: 'שוב למכירה', markedActiveRent: 'שוב להשכרה',
    p_hintPhoto: 'החזיקו להזזה, צבטו להגדלה', p_hintSt: 'גררו להזזה, צבטו לשינוי גודל', p_title: 'יצירת פוסט', p_post: 'פוסט', p_story: 'סטורי', p_style: 'סגנון', p_framed: 'ממוסגר', p_full: 'תמונה מלאה', p_fade: 'גרדיאנט', p_addPhoto: 'הוספת תמונה', p_photosHelp: 'בחרו עד 4 תמונות.', p_alsoListing: 'להוסיף את התמונות הנוספות לנכס', p_moveHint: 'החזיקו תמונה כדי להזיז אותה. צבטו כדי להגדיל.', p_moveHintSt: 'גררו את המדבקה כדי להזיז אותה, צבטו לשינוי גודל. גררו לפח כדי להסיר.', p_sticker: 'מדבקה', p_stickers: 'מדבקות', p_none: 'בלי', p_bg: 'רקע', p_tag: 'צבע תגית', p_font: 'גופן', p_fonts: ['מודרני', 'עגול', 'חזק', 'קלאסי'], p_translate: 'תרגום הכותרת', p_caption: 'כיתוב', p_saveImg: 'שמירת תמונה', p_working: 'רגע…', p_needPhoto: 'בחרו לפחות תמונה אחת.', p_capCopied: 'הכיתוב הועתק. לשמירת התמונה בחרו "שמור תמונה".', p_savedCap: 'התמונה נשמרה. הכיתוב הועתק.', p_saved: 'התמונה נשמרה', p_shareSave: 'שיתוף', p_download: 'הורדת תמונה', p_tapSave: 'בחרו "שמור תמונה" כדי לשמור אותה בתמונות.', p_ready: 'התמונה מוכנה.', p_delete: 'מחיקת הפוסט', p_custom: 'צבע אחר', p_delQ: 'למחוק את הפוסט? הנכס נשאר.',
    posts_h: 'הפוסטים שלי', posts_p: 'הפוסטים והסטוריז ששמרתם, מוכנים לשיתוף בכל מקום או להורדה.', ps_emH: 'צרו את הפוסט הראשון שלכם', posts_soon: 'בחרו נכס ואנחנו נהפוך אותו לפוסט וסטורי לרשתות.', untitled: 'נכס חדש', openMaker: 'פתיחת עורך הכרטיסים',
    prof_h: 'פרופיל', pageH: 'העמוד שלכם ב-Dira Deals', pageP: 'הוסיפו את הקישור לפרופילים שלכם באינסטגרם, בפייסבוק ובוואטסאפ.', username: 'שם משתמש', youH: 'אתם', edit: 'עריכה', settingsH: 'הגדרות', viewPage: 'פתיחת העמוד', share: 'שיתוף', editDetails: 'עריכת פרופיל', proT: 'פרו', myPageH: 'העמוד שלכם', myPageP: 'מה שקונים רואים בעמוד שלכם ב-Dira Deals.', aboutEn: 'עליכם באנגלית', aboutHe: 'עליכם בעברית', aboutPh: 'איפה אתם עובדים, למי אתם עוזרים וכמה זמן אתם בתחום.', aboutHelp: 'מוצג בעמוד שלכם עם Pro.', langsL: 'שפות שאתם מדברים', waL: 'מספר וואטסאפ', waHelp: 'רק אם הוא שונה מהטלפון.', langNames: { en: 'אנגלית', he: 'עברית', fr: 'צרפתית', ru: 'רוסית', es: 'ספרדית', am: 'אמהרית' }, lang: 'שפה', signout: 'יציאה', pageSoon: 'העמוד שלכם עולה יחד עם אתר Dira Deals.',
    err: 'משהו השתבש. נסו שוב.', offline: 'אין חיבור. השינויים יישמרו כשתחזרו לרשת.', micNo: 'המיקרופון לא זמין בדפדפן הזה.'
  }
};
const FEAT_KEYS = ['exclusive', 'ready_now', 'renovated', 'sukkah_balcony', 'safe_room', 'storage', 'shabbat_elevator', 'elevator', 'garden', 'balcony', 'view', 'ac', 'accessible', 'furnished'];
const COL_FEATS = ['exclusive', 'ready_now']; // own columns, not in features
const RENT_ONLY = ['furnished'];
const ROOM_OPTS = ['1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '5.5', '6', '6.5', '7', '8', '9', '10'];
const FLOOR_OPTS = Array.from({ length: 43 }, (_, i) => String(i - 2)); // -2 to 40
const withVal = (opts, v) => (v === '' || v == null || opts.includes(String(v)) ? opts : [...opts, String(v)].sort((a, b) => a - b));
const HIDDEN_FEATS = ['renovated', 'accessible']; // not offered in the form (Yossi 16 Dec); kept so older listings still read
const NO_FLOOR = ['cottage', 'semi', 'house'];
const FLOOR_REQ = ['flat', 'penthouse', 'duplex'];
const PTYPE_KEYS = ['flat', 'garden', 'penthouse', 'duplex', 'cottage', 'semi', 'house'];

/* ---------- state ---------- */
const S = {
  lang: (() => { try { const v = localStorage.getItem('ds-lang'); if (v === 'en' || v === 'he') return v; } catch {} return (navigator.language || '').toLowerCase().startsWith('he') ? 'he' : 'en'; })(),
  session: null, me: null, cities: [], hoods: [], listings: [], events: [], posts: [], videos: [], queue: [], admin: false, vd: null, post: null, loaded: false,
  filter: { deal: 'all', area: 'all', sort: 'new', q: '' }, form: null, sent: null
};
const t = () => W[S.lang];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);

/* ---------- icons ---------- */
const I = (p, w = 20, extra = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
const IC = {
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 2 5 5.4"/>', 20),
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', 18), lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 18),
  sheet: I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>', 20), bookmark: I('<path d="M6 3h12v18l-6-4-6 4z"/>', 18), dl: I('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', 22),
  vid: I('<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>', 22), out: I('<path d="M7 17 17 7M9 7h8v8"/>', 15),
  vcam: I('<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>', 20), play: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>',
  flipcam: I('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2"/><path d="M20 4v4h-4M4 20v-4h4"/>', 22), close: I('<path d="M6 6l12 12M18 6 6 18"/>', 22),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 18),
  sticker: I('<path d="M20.5 12.5V7a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 7v10A3.5 3.5 0 0 0 7 20.5h5.5z"/><path d="M20.5 12.5h-4.5a3.5 3.5 0 0 0-3.5 3.5v4.5"/><path d="M8.5 9.5h.01M14.5 9.5h.01" stroke-width="2.6"/><path d="M8.5 13.5c.8 1 2 1.5 3.3 1.4"/>', 22),
  plus: I('<path d="M12 5v14M5 12h14"/>', 20, 'stroke-width="2.4"'), back: I('<path d="M15 18l-6-6 6-6"/>', 22, 'class="flip"'), dots: `<svg width="20" height="20" viewBox="0 0 24 24" fill="#57534E" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  post: I('<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="9" cy="9" r="1.7"/><path d="m20.5 15.5-4.5-4.5-9.5 9.5"/>', 16), home: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', 22), posts: I('<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="9" cy="9" r="1.7"/><path d="m20.5 15.5-4.5-4.5-9.5 9.5"/>', 22),
  ai: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 4c.9 5.2 2.8 7.1 8 8-5.2.9-7.1 2.8-8 8-.9-5.2-2.8-7.1-8-8 5.2-.9 7.1-2.8 8-8z"/><path d="M18.5 1.5c.45 2.6 1.4 3.55 4 4-2.6.45-3.55 1.4-4 4-.45-2.6-1.4-3.55-4-4 2.6-.45 3.55-1.4 4-4z"/><path d="M19 16c.3 1.75.95 2.4 2.7 2.7-1.75.3-2.4.95-2.7 2.7-.3-1.75-.95-2.4-2.7-2.7 1.75-.3 2.4-.95 2.7-2.7z"/></svg>',
  buyers: I('<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c0-3.2 2.7-5.5 6-5.5 1.6 0 3 .5 4.1 1.4"/><circle cx="17" cy="15" r="3"/><path d="m19.2 17.2 2.3 2.3"/>', 22),
  user: I('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>', 22), spark: I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>', 18),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 17), img: I('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>', 17),
  check: I('<path d="m5 12 5 5 9-10"/>', 16), edit: I('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 18),
  link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 18), trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>', 14, 'stroke-width="2.6"'), mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'), cam: I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 24),
  share: I('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"/>', 18), copy: I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>', 18), undo: I('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', 20), chev: I('<path d="m6 9 6 6 6-6"/>', 14, 'stroke-width="2.4"'), big: I('<path d="m5 12 5 5 9-10"/>', 30, 'stroke-width="2.6"'), warn: I('<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>', 18)
};
IC.eyeOff = I('<path d="M3 3l18 18M10.6 6.1A10.4 10.4 0 0 1 12 6c6.4 0 10 6 10 6a17.6 17.6 0 0 1-3.2 3.8M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 6 10 6a10 10 0 0 0 4.4-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
const LOGO = `<svg width="22" height="27" viewBox="18 10 90 110" aria-hidden="true" style="display:block;flex:none"><path fill-rule="evenodd" fill="#1A66FF" d="M20 12H60A46 46 0 0 1 60 104H38L20 118ZM40 34H58A24 24 0 0 1 58 82H40Z"/></svg>`;
const WM = `<span class="dwmx" dir="ltr"><span class="dwm"><svg class="dwm-d" viewBox="18 10 90 110" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="M20 12H60A46 46 0 0 1 60 104H38L20 118ZM40 34H58A24 24 0 0 1 58 82H40Z"/></svg>ira</span><i class="dtag">STUDIO</i></span>`;
const GOOGLE_G = `<img src="google-g.webp" alt="" width="20" height="20" aria-hidden="true" style="height:auto" />`; // Yossi's official G (31 Dec), same as diradeals.com

/* ---------- data layer ---------- */
/* One sign-in for diradeals.com and Studio (31 Dec): the login lives in cookies on .diradeals.com that both
   addresses read, split across dd-auth.0, dd-auth.1 ... (about 4 KB per cookie). Same code as the website's
   src/lib/sharedAuth.ts. Anywhere else (localhost, ?fake) it stays in localStorage. */
const AUTH_KEY = 'dd-auth', OLD_AUTH = ['sb-onvjkrdalprfjamoezsd-auth-token', 'dd-auth'];
const sharedStore = (() => {
  const on = () => /(^|\.)diradeals\.com$/.test(location.hostname), DOM = '; domain=.diradeals.com; path=/; secure; samesite=lax', CH = 3400;
  const rd = n => { const m = document.cookie.split('; ').find(c => c.startsWith(n + '=')); return m ? m.slice(n.length + 1) : null; };
  const wr = (n, v) => { document.cookie = `${n}=${v === null ? '' : v}${DOM}; max-age=${v === null ? 0 : 34560000}`; };
  const clear = (k, from = 0) => { for (let i = from; i < 12; i++) if (rd(`${k}.${i}`) !== null) wr(`${k}.${i}`, null); };
  const st = {
    getItem(k) {
      if (!on()) { try { return localStorage.getItem(k); } catch { return null; } }
      let out = '', i = 0, p; while ((p = rd(`${k}.${i}`)) !== null) { out += p; i++; }
      if (out) { try { return decodeURIComponent(out); } catch { return null; } }
      if (k === AUTH_KEY) for (const o of OLD_AUTH) { try { const v = localStorage.getItem(o); if (v) { st.setItem(k, v); localStorage.removeItem(o); return v; } } catch {} } // keep people signed in through the change
      return null;
    },
    setItem(k, v) {
      if (!on()) { try { localStorage.setItem(k, v); } catch {} return; }
      const e = encodeURIComponent(v), parts = [];
      for (let at = 0; at < e.length;) { let end = Math.min(at + CH, e.length); const pc = e.lastIndexOf('%', end - 1); if (pc > end - 3 && end < e.length) end = pc; parts.push(e.slice(at, end)); at = end; }
      parts.forEach((p, i) => wr(`${k}.${i}`, p)); clear(k, parts.length);
    },
    removeItem(k) { if (!on()) { try { localStorage.removeItem(k); } catch {} return; } clear(k); if (k === AUTH_KEY) { try { OLD_AUTH.forEach(o => localStorage.removeItem(o)); } catch {} } },
  };
  return st;
})();
const sb = FAKE ? null : createClient(CFG.url, CFG.key, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: AUTH_KEY, storage: sharedStore } });

const real = {
  async session() { const { data } = await sb.auth.getSession(); return data.session; },
  onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => cb(s)); },
  async sendLink(email) { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; },
  async verifyCode(email, token) { const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' }); if (error) throw error; },
  async google() { const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); if (error) throw error; },
  async signOut() { await sb.auth.signOut({ scope: 'local' }); }, // signs out of the website too (shared login)
  async becomeAgent() { const { error } = await sb.rpc('become_agent'); if (error) throw error; },
  async me(uid) { const { data, error } = await sb.from('agents').select('id,slug,name,phone,whatsapp,office,license_no,license_name,license_city,suspended,post_link,website,instagram,facebook,youtube,tiktok,linkedin,headshot_url,logo_url,plan,plan_until,account_type,verified,bio_en,bio_he,languages,hidden,req_hoods,gbp,specialties,qa').eq('id', uid).single(); if (error) throw error; return data; },
  async updateMe(uid, f) { const { error } = await sb.from('agents').update(f).eq('id', uid); if (error) throw error; },
  async slugAvailable(s) { const { data, error } = await sb.rpc('slug_available', { s }); if (error) throw error; return data; },
  async claimSlug(s) { const { data, error } = await sb.rpc('claim_slug', { s }); if (error) throw error; return data; },
  async places() { const [c, n] = await Promise.all([sb.from('cities').select('id,slug,name_en,name_he,sort').order('sort'), sb.from('neighborhoods').select('id,city_id,slug,name_en,name_he,sort').order('sort')]); if (c.error || n.error) throw c.error || n.error; return { cities: c.data, hoods: n.data }; },
  async listings(uid) { const { data, error } = await sb.from('listings').select('*').eq('agent_id', uid).order('updated_at', { ascending: false }); if (error) throw error; return data; },
  async events(ids) { if (!ids.length) return []; const { data, error } = await sb.from('listing_events').select('listing_id,kind,created_at').in('listing_id', ids).limit(20000); if (error) return []; return data; },
  async insert(row) { const { data, error } = await sb.from('listings').insert(row).select('*').single(); if (error) throw error; return data; },
  async update(id, f) { const { data, error } = await sb.from('listings').update(f).eq('id', id).select('*').single(); if (error) throw error; return data; },
  async remove(id) { const { error } = await sb.from('listings').delete().eq('id', id); if (error) throw error; },
  async upload(path, blob) { const { error } = await sb.storage.from('photos').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false }); if (error) throw error; return sb.storage.from('photos').getPublicUrl(path).data.publicUrl; },
  async unload(paths) { if (paths.length) await sb.storage.from('photos').remove(paths); },
  async token() { const s = await this.session(); return s?.access_token || ''; },
  async posts(uid) { const { data, error } = await sb.from('posts').select('*').eq('agent_id', uid).order('updated_at', { ascending: false }); if (error) throw error; return data; },
  async insertPost(row) { const { data, error } = await sb.from('posts').insert(row).select('*').single(); if (error) throw error; return data; },
  async updatePost(id, f) { const { data, error } = await sb.from('posts').update(f).eq('id', id).select('*').single(); if (error) throw error; return data; },
  async removePost(id) { const { error } = await sb.from('posts').delete().eq('id', id); if (error) throw error; },
  async videos(uid) { const { data, error } = await sb.from('videos').select('*').eq('agent_id', uid).order('created_at', { ascending: false }); if (error) throw error; return data; },
  async insertVideo(row) { const { data, error } = await sb.from('videos').insert(row).select('*').single(); if (error) throw error; return data; },
  async updateVideo(id, f) { const { data, error } = await sb.from('videos').update(f).eq('id', id).select('*').single(); if (error) throw error; return data; },
  async removeVideo(id) { const { error } = await sb.from('videos').delete().eq('id', id); if (error) throw error; },
  async articles(uid) { const { data, error } = await sb.from('articles').select('*').eq('agent_id', uid).order('updated_at', { ascending: false }); if (error) throw error; return data; },
  async insertArticle(row) { const { data, error } = await sb.from('articles').insert(row).select('*').single(); if (error) throw error; return data; },
  async updateArticle(id, f) { const { data, error } = await sb.from('articles').update(f).eq('id', id).select('*').single(); if (error) throw error; return data; },
  async removeArticle(id) { const { error } = await sb.from('articles').delete().eq('id', id); if (error) throw error; },
  async adminSetMyPlan(plan) { const { error } = await sb.rpc('admin_set_my_plan', { p: plan }); if (error) throw error; },
  async uploadVideo(path, blob) { const { error } = await sb.storage.from('videos').upload(path, blob, { contentType: blob.type || 'video/mp4', upsert: false }); if (error) throw error; return sb.storage.from('videos').getPublicUrl(path).data.publicUrl; },
  async unloadVideo(paths) { if (paths.length) await sb.storage.from('videos').remove(paths); },
  async isAdmin(uid) { const { data } = await sb.from('admins').select('user_id').eq('user_id', uid).maybeSingle(); return !!data; },
  async reviewQueue() { const { data, error } = await sb.from('videos').select('*, agents(name, slug)').eq('home_status', 'review').order('created_at'); if (error) throw error; return data; },
  async review(id, ok) { const { error } = await sb.rpc('review_video', { vid: id, ok }); if (error) throw error; },
  async checkLicense(lic) { const { data, error } = await sb.rpc('check_license', { lic }); if (error) throw error; return data; },
  async confirmLicense(lic) { const { data, error } = await sb.rpc('confirm_license', { lic }); if (error) throw error; return data; },
  async flagName(verdict, typed) { await sb.rpc('flag_name_check', { verdict, typed }); },
  async adminQueue() { const { data, error } = await sb.rpc('admin_queue'); if (error) throw error; return data; },
  async adminAgents(q) { const { data, error } = await sb.rpc('admin_agents', { q }); if (error) throw error; return data; },
  async adminAgent(aid) { const { data, error } = await sb.rpc('admin_agent', { aid }); if (error) throw error; return data; },
  async adminSet(what, target, val) { const { error } = await sb.rpc('admin_set', { what, target, val }); if (error) throw error; },
  async adminRequests() { const { data, error } = await sb.rpc('admin_requests'); if (error) throw error; return data; },
  async adminReqAct(a, id) { const { error } = await sb.rpc('admin_request_act', { p_action: a, p_id: id }); if (error) throw error; },
  async buyerReqs(aid) { const { data, error } = await sb.rpc('agent_requests', { p_agent: aid }); if (error) throw error; return data || []; },
  async sellerLeads(aid) { const { data, error } = await sb.rpc('agent_seller_leads', { p_agent: aid }); if (error) throw error; return data; },
  async contactSeller(id, kind, note, aid) { const { error } = await sb.rpc('agent_contact_seller', { p_listing: id, p_kind: kind, p_note: note || null, p_agent: aid }); if (error) throw error; },
  async adminSetPlan(aid, plan, until) { const { error } = await sb.rpc('admin_set_plan', { p_agent: aid, p_plan: plan, p_until: until || null }); if (error) throw error; },
  async sendHomes(rid, ids, note, aid) { const { error } = await sb.rpc('agent_send_homes', { p_request: rid, p_listings: ids, p_note: note || null, p_agent: aid }); if (error) throw error; },
  async setAreas(hoods, aid) { const { error } = await sb.rpc('agent_set_areas', { p_hoods: hoods, p_agent: aid }); if (error) throw error; }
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
    async me() { return { ...D.agent }; }, async becomeAgent() { D.agent.account_type = 'agent'; persist(); }, async updateMe(_u, f) { Object.assign(D.agent, f); persist(); },
    async slugAvailable(s) { return /^[a-z0-9]([a-z0-9-]{1,28})[a-z0-9]$/.test(s) && !D.slugs.includes(s); }, async claimSlug(s) { if (!(await this.slugAvailable(s))) throw new Error('taken'); D.agent.slug = s; persist(); return s; },
    async places() { return { cities: [{ id: 1, slug: 'beit-shemesh', name_en: 'Beit Shemesh', name_he: 'בית שמש', sort: 1 }, { id: 2, slug: 'jerusalem', name_en: 'Jerusalem', name_he: 'ירושלים', sort: 2 }], hoods: [{ id: 1, city_id: 1, slug: 'rbs-a', name_en: 'RBS A', name_he: 'רמב״ש א׳', sort: 1 }, { id: 2, city_id: 1, slug: 'rbs-b', name_en: 'RBS B', name_he: 'רמב״ש ב׳', sort: 2 }, { id: 4, city_id: 1, slug: 'sheinfeld', name_en: 'Sheinfeld', name_he: 'שיינפלד', sort: 3 }, { id: 5, city_id: 1, slug: 'mishkafayim', name_en: 'Mishkafayim', name_he: 'משקפיים', sort: 4 }, { id: 6, city_id: 1, slug: 'neve-shamir', name_en: 'Neve Shamir', name_he: 'נווה שמיר', sort: 5 }, { id: 7, city_id: 1, slug: 'rbs-gimel', name_en: 'RBS Gimel', name_he: 'רמב״ש ג׳', sort: 6 }, { id: 3, city_id: 2, slug: 'baka', name_en: 'Baka', name_he: 'בקעה', sort: 1 }] }; },
    async listings() { return D.listings.map(x => ({ ...x })).sort((a, b) => b.updated_at.localeCompare(a.updated_at)); },
    async events(ids) { return ids.flatMap((id, i) => Array.from({ length: (i + 1) * 3 }, (_, k) => ({ listing_id: id, kind: k % 3 ? 'view' : 'phone_tap', created_at: new Date(Date.now() - k * 36e5).toISOString() }))); },
    async insert(row) { const now = new Date().toISOString(); const x = { id: 'l-' + uid(), slug: uid(), status: 'active', publish: true, photos: [], features: [], created_at: now, updated_at: now, published_at: row.is_draft ? null : now, ...row }; D.listings.push(x); persist(); return { ...x }; },
    async update(id, f) { const x = D.listings.find(l => l.id === id); if (x.is_draft && f.is_draft === false) x.published_at = new Date().toISOString(); Object.assign(x, f, { updated_at: new Date().toISOString() }); persist(); return { ...x }; },
    async remove(id) { D.listings = D.listings.filter(l => l.id !== id); persist(); },
    async upload(_p, blob) { return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); }, async unload() {},
    async token() { return 'fake'; },
    async posts() { return (D.posts || []).map(p => ({ ...p })); },
    async insertPost(row) { const now = new Date().toISOString(); const p = { id: 'p-' + uid(), created_at: now, updated_at: now, ...row }; (D.posts ||= []).unshift(p); persist(); return { ...p }; },
    async updatePost(id, f) { const p = D.posts.find(q => q.id === id); Object.assign(p, f, { updated_at: new Date().toISOString() }); persist(); return { ...p }; },
    async removePost(id) { D.posts = D.posts.filter(p => p.id !== id); persist(); },
    async videos() { return (D.videos || []).map(v => ({ ...v })); },
    async insertVideo(row) { const now = new Date().toISOString(); const v = { id: 'v-' + uid(), views: 0, created_at: now, updated_at: now, ...row }; if (!['none', 'review'].includes(v.home_status)) v.home_status = 'review'; (D.videos ||= []).unshift(v); persist(); return { ...v }; },
    async updateVideo(id, f) { const v = D.videos.find(q => q.id === id); Object.assign(v, f, { updated_at: new Date().toISOString() }); persist(); return { ...v }; },
    async removeVideo(id) { D.videos = D.videos.filter(v => v.id !== id); persist(); },
    async articles() { return (D.articles || []).map(v => ({ ...v })); },
    async insertArticle(row) { const now = new Date().toISOString(); const v = { id: 'a-' + uid(), views: 0, created_at: now, updated_at: now, published_at: row.status === 'published' ? now : null, ...row }; (D.articles ||= []).unshift(v); persist(); return { ...v }; },
    async updateArticle(id, f) { const v = D.articles.find(q => q.id === id); const now = new Date().toISOString(); Object.assign(v, f, { updated_at: now }); if (v.status === 'published' && !v.published_at) v.published_at = now; persist(); return { ...v }; },
    async removeArticle(id) { D.articles = (D.articles || []).filter(v => v.id !== id); persist(); },
    async adminSetMyPlan(plan) { if (D.agent) D.agent.plan = plan; persist(); },
    async uploadVideo(_p, blob) { return URL.createObjectURL(blob); }, async unloadVideo() {},
    async isAdmin() { return !!window.__admin; }, async reviewQueue() { return (D.videos || []).filter(v => v.home_status === 'review').map(v => ({ ...v, agents: { name: D.agent?.name } })); },
    async review(id, ok) { const v = D.videos.find(q => q.id === id); v.home_status = ok ? 'approved' : 'rejected'; persist(); },
    async checkLicense(lic) { if (!/^\d{5,9}$/.test(lic)) return { found: false, bad: true }; if (lic.startsWith('9')) return { found: false }; if (lic === '8888888') return { found: false, error: true }; return lic === '3104582' ? { found: true, name: 'רבקה כהן', city: 'בית שמש' } : { found: true, name: 'ישראל ישראלי', city: 'ירושלים' }; },
    async confirmLicense(lic) { const r = await this.checkLicense(lic); if (r.found) { Object.assign(D.agent, { license_no: lic, license_name: r.name, license_city: r.city, verified: true }); persist(); } return r; },
    async flagName(verdict, typed) { (D.flags ||= []).push({ verdict, typed }); persist(); },
    async adminQueue() { return D.aq || { flags: [], reports: [], owners: [{ id: 'o1', name: 'Sarah', email: 'sarah.levi@gmail.com', phone: '052-555-0134', whatsapp: '052-555-0134', listings: [{ id: 'l1', deal: 'sale', property_type: 'flat', price: 2350000, rooms: 4, size_sqm: 105, street: 'HaNachal', house_no: '12', neighborhood: 'RBS A', photos: ['mockimg/p1.jpg', 'mockimg/p2.jpg', 'mockimg/p3.jpg'], description: 'Bright apartment on the 2nd floor, sukkah balcony, safe room.' }] }] }; },
    async adminAgents() { return D.aa || []; }, async adminAgent() { return D.ag || null; },
    async adminSet(what, target, val) { (D.adminLog ||= []).push([what, target, val]); persist(); },
    async adminRequests() { return null; }, async adminReqAct(a, id) { (D.adminLog ||= []).push(['req', a, id]); persist(); },
    async buyerReqs() { return null; }, async sellerLeads() { return null; }, async contactSeller() {}, async adminSetPlan() {}, async sendHomes() {}, async setAreas(h) { D.agent.req_hoods = h; persist(); }
  };
})();
const db = FAKE ? fake : real;

// Pro = paid plan still running (same rule as the website's isMember).
const isPro = (m) => !!m && m.plan === 'member' && (!m.plan_until || new Date(m.plan_until).getTime() > Date.now());
async function ai(body) {
  if (FAKE && window.__aiFake) return window.__aiFake(body);
  const r = await fetch(CFG.ai, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (await db.token()) }, body: JSON.stringify({ ...body, lang: S.lang }) });
  const j = await r.json().catch(() => ({ error: 'fail' }));
  if (!r.ok || j.error) throw Object.assign(new Error(j.error || 'fail'), { code: j.error });
  return j;
}

/* ---------- helpers ---------- */
const fmtPrice = (x) => { if (x.price_hidden) return t().onRequest; if (x.price == null) return ''; const n = '₪' + Number(x.price).toLocaleString('en-US'); return x.deal === 'rent' ? n + ' ' + t().month : n; };
const hoodOf = x => S.hoods.find(h => h.id === x.neighborhood_id); const cityOf = x => S.cities.find(c => c.id === x.city_id) || S.cities.find(c => c.id === hoodOf(x)?.city_id);
const pn = p => p ? (S.lang === 'he' && p.name_he) || p.name_en : '';
const hoodName = x => pn(hoodOf(x)) || x.neighborhood_text || ''; const cityName = x => pn(cityOf(x)) || x.city_text || '';
const streetLine = x => [x.street, x.house_no].filter(Boolean).join(' ');
const addrLine = x => streetLine(x) || [hoodName(x), cityName(x)].filter(Boolean).join(', ') || '—';
const roomsTxt = r => r == null ? '' : (r === 1 ? '1 ' + t().room1 : r + ' ' + t().rooms);
const metaLine = x => [roomsTxt(x.rooms), x.size_sqm ? x.size_sqm + ' ' + t().sqm : '', x.street ? hoodName(x) : ''].filter(Boolean).join(' · ');
function ago(iso) {
  if (!iso) return ''; const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5), w = t();
  if (d <= 0) return w.today; if (d === 1) return w.yesterday; if (d < 7) return w.daysAgo(d); if (d < 30) return w.weeksAgo(Math.floor(d / 7)); return w.monthsAgo(Math.floor(d / 30));
}
const listingUrl = x => `${CFG.site}/${S.lang}/listing/${x.slug}`;
const pageUrl = () => `${CFG.site}/${S.me?.slug || ''}`;
// Links shared from Studio say where they were shared, so Dira Deals can show agents which channel brought buyers.
const utm = (u, src) => u + (u.includes('?') ? '&' : '?') + 'utm_source=' + src;
function toast(msg, ms = 2600, act) { document.querySelectorAll('.toast').forEach(x => x.remove()); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg; if (act) { const b = document.createElement('button'); b.textContent = act.label; b.onclick = () => { el.remove(); act.fn(); }; el.appendChild(b); ms = Math.max(ms, 5000); } document.body.appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 180); }, ms); }
async function copy(txt) { try { await navigator.clipboard.writeText(txt); } catch { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast(t().copied); }
const isDone = me => !!(me && me.name && me.phone && me.office && (me.verified || S.admin));
function go(h) { if (location.hash === h) render(); else location.hash = h; }

async function resizePng(file, max = 600) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
async function uploadLogo(file) {
  try { const b = await resizePng(file, 600); const url = await db.upload(`${S.me.id}/profile/logo-${rid()}.png`, b); await db.updateMe(S.me.id, { logo_url: url }); S.me.logo_url = url; render(); } catch (e) { console.error(e); toast(t().err); }
}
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
// hold and drag a photo to reorder (pointer events; works with touch and mouse)
let phDrag = null;
document.addEventListener('pointerdown', e => {
  const tile = e.target.closest('[data-ph]'); if (!tile || e.target.closest('button') || !S.form) return;
  const d = phDrag = { tile, from: +tile.dataset.ph, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  d.t = setTimeout(() => { if (phDrag !== d) return; d.on = true; tile.classList.add('dragging'); try { tile.setPointerCapture(d.id); } catch {} try { navigator.vibrate?.(12); } catch {} }, e.pointerType === 'mouse' ? 120 : 300);
});
document.addEventListener('pointermove', e => {
  const d = phDrag; if (!d || e.pointerId !== d.id) return;
  if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) { clearTimeout(d.t); phDrag = null; } return; }
  e.preventDefault(); d.tile.style.transform = `translate(${e.clientX - d.x}px, ${e.clientY - d.y}px) scale(1.05)`;
  const over = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.matches?.('[data-ph]') && el !== d.tile);
  document.querySelectorAll('[data-ph].over').forEach(el => el.classList.remove('over')); if (over) over.classList.add('over'); d.to = over ? +over.dataset.ph : null;
}, { passive: false });
const phEnd = e => {
  const d = phDrag; if (!d) return; clearTimeout(d.t); phDrag = null; if (!d.on) return;
  const F = S.form; if (F && d.to != null && d.to !== d.from) { const [u] = F.photos.splice(d.from, 1); F.photos.splice(d.to, 0, u); F.is_draft ? scheduleSave() : (F.dirty = true); }
  render();
};
document.addEventListener('pointerup', phEnd); document.addEventListener('pointercancel', phEnd);
document.addEventListener('touchmove', e => { if (phDrag?.on) e.preventDefault(); }, { passive: false });
const toDataUrl = blob => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
const pathOf = url => { const m = /\/object\/public\/photos\/(.+)$/.exec(url || ''); return m ? decodeURIComponent(m[1]) : null; };
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/* ---------- shell ---------- */
const actBar = () => S.actAs ? `<div class="actbar" role="status"><span>${esc(S.lang === 'he' ? 'עובדים בתור' : 'Working as')} <b>${esc(S.me?.name || '')}</b></span><button data-a="act-exit">${esc(S.lang === 'he' ? 'חזרה לחשבון שלי' : 'Back to my account')}</button></div>` : '';
/* App switcher on the logo (31 Dec). Same code in studio.js and the website's Base.astro. */
function ddSwitch(btn, cur, studioHref, dealsHref, he) {
  var old = document.querySelector('.swm'); if (old) { old.remove(); btn.setAttribute('aria-expanded', 'false'); if (old.dataset.for === cur) return; }
  var D = function (bg) { return '<span class="swi" style="background:' + bg + '"><svg width="16" height="20" viewBox="18 10 90 110" aria-hidden="true"><path fill-rule="evenodd" fill="#fff" d="M20 12H60A46 46 0 0 1 60 104H38L20 118ZM40 34H58A24 24 0 0 1 58 82H40Z"/></svg></span>'; };
  var ck = '<svg class="swc" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  var item = function (k, href, bg, name, sub) { var on = k === cur; return '<a class="swa' + (on ? ' on' : '') + '" role="menuitem" href="' + href + '"' + (on ? ' aria-current="page"' : '') + '>' + D(bg) + '<span><b>' + name + '</b><small>' + sub + '</small></span>' + (on ? ck : '') + '</a>'; };
  var m = document.createElement('div'); m.className = 'swm'; m.setAttribute('role', 'menu'); m.dataset.for = cur; m.dir = he ? 'rtl' : 'ltr';
  m.innerHTML = '<p class="swl">' + (he ? 'מעבר אל' : 'Switch to') + '</p>'
    + item('deals', dealsHref, '#1C1917', 'Dira Deals', he ? 'אתר הנכסים' : 'The listings website')
    + item('studio', studioHref, '#1A66FF', 'Dira Studio', he ? 'הנכסים, הפוסטים והלידים שלכם' : 'Your listings, posts and leads'); // fixed order, Dira Deals first (1 Jan)
  document.body.appendChild(m);
  var r = (btn.closest('.swwrap') || btn).getBoundingClientRect(); m.style.top = Math.round(r.bottom + 8) + 'px';
  var mw = m.offsetWidth, x = he ? r.right - mw : r.left; x = Math.min(Math.max(12, x), innerWidth - mw - 12); m.style.left = Math.round(x) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  var close = function () { m.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', away, true); document.removeEventListener('keydown', esc); removeEventListener('scroll', close); removeEventListener('resize', close); };
  var away = function (e) { if (!m.contains(e.target) && !btn.contains(e.target)) close(); };
  var esc = function (e) { if (e.key === 'Escape') { close(); btn.focus(); } };
  m.addEventListener('click', function () { close(); }); // the ticked app also goes to its home page
  setTimeout(function () { document.addEventListener('click', away, true); document.addEventListener('keydown', esc); addEventListener('scroll', close, { passive: true }); addEventListener('resize', close); }, 0);
  var f = m.querySelector('.swa:not(.on)'); if (f && btn.matches(':focus-visible')) f.focus();
}
const SWCHEV = '<svg class="swchev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
// Logo = home link; the arrow beside it opens the switcher (1 Jan: Yossi lost the way home when the whole logo opened the menu).
const swBtn = (cls) => `<span class="swwrap ${cls}w"><a class="${cls}" href="#/listings" aria-label="Dira Studio">${WM}</a><button type="button" class="swbtn" data-sw aria-haspopup="menu" aria-expanded="false" aria-label="${S.lang === 'he' ? 'מעבר בין Dira Deals ל-Dira Studio' : 'Switch between Dira Deals and Dira Studio'}">${SWCHEV}</button></span>`;
const header = () => actBar() + `<header class="top"><div class="row">${swBtn('wm')}<a class="ava${location.hash.startsWith('#/profile') && false ? ' on' : ''}${adminCount() ? ' dot' : ''}" href="#/profile" aria-label="${esc(t().profile)}" ${location.hash.startsWith('#/profile') ? 'aria-current="page"' : ''}>${S.me?.headshot_url ? `<img src="${esc(S.me.headshot_url)}" alt="">` : IC.user}${adminCount() ? '<i class="adot" aria-hidden="true"></i>' : ''}</a></div></header>${S.me?.suspended ? `<div class="suspbar">${esc(t().suspNote)}</div>` : ''}${proBar()}`;
const adminCount = () => S.admin && S.aq ? (S.aq.flags || []).length + (S.aq.reports || []).length + (S.aq.owners || []).length + (S.ar?.unanswered || []).length + (S.ar?.mail_fails || []).length + (S.queue || []).length : 0;
const NAVB = /[?&]navb\b/.test(location.search);
const backHeaderA = (title, act, v) => `<header class="top"><div class="row back"><button class="iconbtn" data-a="${act}" data-v="${v}" aria-label="Back">${IC.back}</button><h1>${esc(title)}</h1></div></header>`;
const backHeader = (title, to = '#/listings') => `<header class="top"><div class="row back"><a class="iconbtn" href="${to}" aria-label="Back">${IC.back}</a><h1>${esc(title)}</h1></div></header>`;
function nav(i) { const w = t(), it = [['#/listings', IC.home], ['#/posts', IC.posts], ['#/videos', IC.vid], ['#/buyers', IC.buyers]], lb = [...w.tabs, bw().tab], nb = (S.breq || []).filter(r => r.st === 'new').length + (isPro(S.me) ? (S.sell || []).filter(r => r.st === 'new').length : 0); if (NAVB) return ''; return `<button class="fab" data-a="create" aria-label="${esc(w.c_h)}">${I('<path d="M12 5v14M5 12h14"/>', 28)}</button><nav class="nav"><div class="in">${it.map(([h, ic], k) => `<a href="${h}" ${k === i ? 'aria-current="page"' : ''}><span class="nvi">${ic}${k === 3 && nb ? `<i class="nbadge">${nb}</i>` : ''}</span>${esc(lb[k])}</a>`).join('')}</div></nav>`; }
function topSwitch(i) { if (!NAVB || i < 0) return ''; const w = t(); return `<div class="seg topsw" style="grid-template-columns:1fr 1fr">${[['#/listings', w.tabs[0]], ['#/posts', w.tabs[1]]].map(([h, l], k) => `<a href="${h}" aria-pressed="${k === i}">${esc(l)}</a>`).join('')}</div>`; }
const TAGP = '<svg class="tp" viewBox="0 0 12 22" aria-hidden="true"><path d="M12.5 0H10a3 3 0 0 0-2.2 1L1 9.6a2.2 2.2 0 0 0 0 2.8L7.8 21a3 3 0 0 0 2.2 1h2.5z" fill="var(--tb)"/></svg>';
const tag = (cls, txt) => `<span class="tag ${cls}"><span class="tb">${esc(txt)}</span></span>`;

/* ---------- screens ---------- */
function vSignup() {
  const w = t();
  if (S.sent) return `<main style="padding:72px 24px 40px;gap:18px"><div class="ptitle center"><h1>${esc(w.sent_h)}</h1><p>${esc(w.sent_p.replace('{e}', S.sent))}</p></div>
  <form data-form="code" class="fld" style="margin-top:12px"><label class="help" for="code">${esc(w.useCode)}</label><input class="inp" id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="${esc(w.codePh)}" dir="ltr"><button class="btn pri big full" type="submit">${esc(w.verify)}</button></form>
  <div class="center" style="display:flex;justify-content:center;gap:12px"><button class="link" data-a="resend">${esc(w.resend)}</button><button class="link" data-a="other-email">${esc(w.otherEmail)}</button></div></main>`;
  const fs = fromSite();
  return `<main style="padding:28px 24px 28px;gap:0">${fs ? `<a href="${CFG.site}/${S.lang}" class="backdd">${S.lang === 'he' ? '→' : '←'} ${esc(w.backDD)}</a>` : ''}
  <div style="display:flex;justify-content:center"><span class="wm" style="flex:none;font-size:20px">${WM}</span></div>
  <div class="empty-ill" aria-hidden="true" style="margin-top:36px;height:210px"><div class="ghostcard" style="top:24px;left:calc(50% - 155px);transform:rotate(-8deg);opacity:.7"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:24px;left:calc(50% + 5px);transform:rotate(8deg);opacity:.7"><div class="p"></div><div class="l" style="width:40%"></div><div class="l" style="width:70%"></div></div><div class="ghostcard" style="top:0;left:calc(50% - 75px);z-index:2"><div class="p" style="background:#DCE9F9"></div><div class="l" style="width:45%;background:#1A66FF;opacity:.5"></div><div class="l" style="width:75%"></div><div class="l" style="width:55%"></div></div></div>
  <div class="ptitle center" style="margin-top:24px;gap:10px">${S.inviteName ? `<span class="invtag">${esc(S.lang === 'he' ? 'הזמנה אישית' : 'Personal invite')}</span><h1>${esc(S.lang === 'he' ? `${S.inviteName}, הוזמנת להצטרף` : `${S.inviteName}, you're invited`)}</h1><p style="font-size:17px">${esc(S.lang === 'he' ? 'אחד מ-10 הסוכנים המייסדים של Dira Deals. ההרשמה לוקחת 2 דקות, ואת השאר אנחנו מסדרים.' : 'One of the first 10 founding agents on Dira Deals. Signing up takes 2 minutes, and we set up the rest.')}</p>` : `<h1>${esc(fs ? w.fromSiteH : w.signup_h)}</h1><p style="font-size:17px">${esc(fs ? w.fromSiteP : w.signup_p)}</p>`}<span style="align-self:center;display:inline-flex;align-items:center;gap:6px;margin-top:4px;font-size:15px;font-weight:600;color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 12px">${esc(w.founding)}<span style="font-size:12px;font-weight:600;color:#fff;background:var(--blue);border-radius:999px;padding:2px 8px;letter-spacing:.04em">PRO</span></span></div>
  <form data-form="email" class="sgn-form" style="display:flex;flex-direction:column;gap:12px;margin-top:auto;padding-top:28px">
  ${CFG.google ? `<button type="button" class="btn ghost big" data-a="google" style="border-color:#D6D2CC">${GOOGLE_G}${esc(w.google)}</button>` : ''}
  ${CFG.email || !CFG.google ? `<input class="inp" type="email" name="email" autocomplete="email" required placeholder="${esc(w.emailPh)}" dir="ltr" aria-label="${esc(w.emailPh)}">
  <button class="btn ${CFG.google ? 'soft' : 'pri'} big" type="submit">${IC.mail}${esc(w.sendLink)}</button>` : ''}
  <p class="help center">${esc(CFG.email || !CFG.google ? w.nopw : w.gnote)}</p><p class="small center" style="line-height:1.45">${esc(w.terms).replace(/(Terms|לתנאי השימוש)/, '<a href="terms.html" target="_blank" style="color:inherit;display:inline-block;padding:14px 2px;margin:-14px -2px">$1</a>').replace(/(Privacy policy|למדיניות הפרטיות)/, '<a href="privacy.html" target="_blank" style="color:inherit;display:inline-block;padding:14px 2px;margin:-14px -2px">$1</a>')}</p></form></main>`;
}

/* Shared login (31 Dec): a homeowner or buyer signed in on diradeals.com who opens Studio. Studio is for agents,
   so say who they're signed in as and let them go back, switch account, or set up Studio as an agent. */
const isSiteUser = m => !!m && (m.account_type === 'owner' || m.account_type === 'buyer');
function vSiteUser() {
  const he = S.lang === 'he', em = S.session?.user?.email || '';
  const who = S.me.account_type === 'owner' ? (he ? 'בעלי נכס' : 'a homeowner') : (he ? 'מחפשי דירה' : 'a home buyer');
  return `<main style="padding:28px 24px 28px;gap:0">
  <div style="display:flex;justify-content:center"><span class="wm" style="flex:none;font-size:20px">${WM}</span></div>
  <div class="ptitle center" style="margin-top:56px;gap:10px"><h1>${esc(he ? 'Dira Studio מיועד לסוכני נדל"ן' : 'Dira Studio is for real estate agents')}</h1>
  <p>${esc(he ? `נכנסת לחשבון ${who} עם` : `You're signed in as ${who} with`)} <bdi dir="ltr">${esc(em)}</bdi></p></div>
  <div style="display:flex;flex-direction:column;gap:12px;margin-top:auto;padding-top:28px">
  <a class="btn pri big" href="${CFG.site}/${S.lang}/account">${esc(he ? 'לחשבון שלי ב-Dira Deals' : 'Go to my Dira Deals account')}</a>
  <button class="btn soft big" data-a="become-agent">${esc(he ? 'אני סוכן/ת, להקים את Studio' : "I'm an agent, set up Studio")}</button>
  <button class="link center" data-a="signout" style="padding:12px">${esc(he ? 'כניסה עם חשבון אחר' : 'Use another account')}</button></div></main>`;
}

function vDetails(edit) {
  const w = t(), m = S.me || {}, D = S.det ||= {};
  const v = k => D[k] ?? m[k] ?? '';
  const slug = D.slug ?? S.inviteSlug ?? suggestSlug({ ...m, name: v('name') });
  const req = `<span class="req">${esc(w.required)}</span>`;
  return `${edit ? backHeader(w.editDetails, '#/profile') : `<header class="top"><div class="row"><span class="wm" style="flex:1">${WM}</span></div></header>`}
  <main style="gap:14px">${edit ? '' : `<div class="ptitle"><h1>${esc(w.det_h)}</h1><p>${esc(w.det_p)}</p></div>`}
  <form data-form="details" style="display:flex;flex-direction:column;gap:14px" novalidate>
  ${edit ? '<div class="card esgroup">' + esOpen('basics', S.lang === 'he' ? 'פרטים בסיסיים' : 'Basics', S.me?.headshot_url ? 0 : 1) : ''}
  <div style="display:flex;align-items:center;gap:14px"><span class="ava" style="width:72px;height:72px;border:1.5px dashed #A8A29E;background:#fff">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" alt="">` : IC.cam}</span><label class="btn soft" style="min-height:44px">${esc(m.headshot_url ? w.changePhoto : w.addPhoto)}<input type="file" accept="image/*" data-a="headshot" hidden></label></div>
  <label class="fld"><span class="lbl">${esc(w.name)}${req}</span><input class="inp" name="name" value="${esc(v('name'))}" autocomplete="name" required></label>
  <label class="fld"><span class="lbl">${esc(w.phone)}${req}</span><input class="inp" name="phone" value="${esc(v('phone'))}" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="052-123-4567" required><span class="help">${esc(w.phoneHelp)}</span></label>
  <label class="fld"><span class="lbl">${esc(w.office)}${req}</span><input class="inp" name="office" value="${esc(v('office'))}" autocomplete="organization" placeholder="${esc(w.officePh)}" required><span class="help">${esc(w.officeHelp)}</span></label>
  <div class="fld"><span class="lbl">${esc(w.logo)} <span class="opt">(${esc(w.optional)})</span></span><div style="display:flex;align-items:center;gap:12px">${m.logo_url ? `<span class="logobox"><img src="${esc(m.logo_url)}" alt=""></span>` : ''}<label class="btn soft" style="min-height:44px">${esc(m.logo_url ? w.logoChange : w.logoAdd)}<input type="file" accept="image/*" data-a="logo" hidden></label>${m.logo_url ? `<button class="linkbtn" data-a="logo-del">${esc(w.remove)}</button>` : ''}</div><span class="help">${esc(w.logoHelp)}</span></div>
  ${licField(w, v, req)}
  <div class="fld"><label class="lbl" for="slug">${esc(w.addr)}${req}</label><div class="inp slug"><input id="slug" name="slug" value="${esc(slug)}" autocapitalize="off" autocomplete="off" spellcheck="false" dir="ltr"><span data-slug-state></span></div><span class="help" dir="auto">${esc(w.yourPage)} <b dir="ltr" data-slug-url style="color:var(--ink);font-weight:600">diradeals.com/${esc(slug)}</b></span><span class="help">${esc(w.addrHelp)}</span></div>${S.inviteSlug && slug === S.inviteSlug ? `<span class="invres">${esc(S.lang === 'he' ? 'שמרנו לכם את השם הזה מההזמנה' : 'Reserved for you from your invite')}</span>` : ''}
  ${edit ? `${esClose}${esOpen('page', S.lang === 'he' ? 'ביו ושפות' : 'Bio and languages', (S.me?.bio_en || S.me?.bio_he ? 0 : 1) + ((S.me?.languages || []).length ? 0 : 1))}
  <label class="fld"><span class="lbl">${esc(w.aboutEn)}</span><textarea class="inp" name="bio_en" rows="4" dir="ltr" maxlength="600" placeholder="${esc(S.lang === 'en' ? w.aboutPh : '')}">${esc(v('bio_en'))}</textarea></label>
  <label class="fld"><span class="lbl">${esc(w.aboutHe)}</span><textarea class="inp" name="bio_he" rows="4" dir="rtl" maxlength="600" placeholder="${esc(S.lang === 'he' ? w.aboutPh : '')}">${esc(v('bio_he'))}</textarea><span class="help">${esc(w.aboutHelp)}</span></label>
  <div class="fld"><span class="lbl">${esc(w.langsL)}</span><div class="langchips">${Object.entries(w.langNames).map(([k, n]) => `<label class="lchip"><input type="checkbox" name="lang_${k}" ${(D.languages ?? m.languages ?? []).includes(k) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></div>
  <label class="fld"><span class="lbl">${esc(w.waL)} <span class="opt">(${esc(w.optional)})</span></span><input class="inp" name="whatsapp" value="${esc(v('whatsapp'))}" type="tel" inputmode="tel" dir="ltr" placeholder="052-123-4567"><span class="help">${esc(w.waHelp)}</span></label>${esClose}` : ''}
  ${edit ? editExtras(w) + '</div>' : ''}
  <p class="err" data-err hidden></p>
  </form></main>
  <div class="bottombar"><div class="in"><button class="btn pri big full" data-a="save-details">${esc(edit ? w.save : w.create)}</button></div></div>`;
}
// Edit profile in collapsible sections (Yossi 28 Dec): each shows what's missing; a "+ Bio" etc. opens its section.
function esOpen(id, title, miss) {
  const he = S.lang === 'he';
  const st = miss ? `<span class="es-st es-miss">${esc(he ? `${miss} חסרים` : `${miss} missing`)}</span>` : `<span class="es-st es-ok">\u2713</span>`;
  return `<details class="esec" data-sec="${id}" ${S.edOpen === id ? 'open' : ''}><summary><b>${esc(title)}</b>${st}<span class="es-chev">${I('<path d="M6 9l6 6 6-6"/>', 18)}</span></summary><div class="esec-b">`;
}
const esClose = '</div></details>';
// Everything about the agent's page in one place (Yossi 28 Dec): About you and Website and socials live on the Edit page
// (they used to be separate sheets). Missing items get a small amber "Not added" next to their label.
function editExtras(w) {
  const he = S.lang === 'he', m = S.me || {}, L = he ? 'he' : 'en', D = S.det || {}, sp = D.specialties ?? m.specialties ?? [], qa = m.qa || [];
  const NA = `<span class="fmiss">${esc(he ? 'לא נוסף' : 'Not added')}</span>`;
  const H = (id, t, p) => `<div class="divider" style="margin:6px -16px"></div><div class="ptitle" id="${id}" style="padding:0"><h2 style="font-size:19px;font-weight:600;color:var(--ink)">${esc(t)}</h2>${p ? `<p>${esc(p)}</p>` : ''}</div>`;
  const SL = { website: [he ? 'האתר שלכם' : 'Your website', 'https://'], gbp: [he ? 'פרופיל עסק בגוגל' : 'Google Business Profile', he ? 'קישור למפות גוגל' : 'Google Maps link'], instagram: ['Instagram', he ? 'שם משתמש או קישור' : 'Username or link'], facebook: ['Facebook', he ? 'קישור לעמוד או לפרופיל' : 'Page or profile link'], youtube: ['YouTube', he ? 'שם הערוץ או קישור' : 'Channel name or link'], tiktok: ['TikTok', he ? 'שם משתמש או קישור' : 'Username or link'], linkedin: ['LinkedIn', he ? 'קישור לפרופיל' : 'Profile link'] };
  const iv = (S.videos || []).find(v => v.kind === 'about'), live = (S.listings || []).filter(x => !x.is_draft && x.publish !== false && x.status === 'active').length;
  const go = `<span class="pgo">${he ? '‹' : '›'}</span>`;
  const row = (act, title, val, warn) => `<button type="button" class="mi prow" data-a="${act}"><b class="prt1">${esc(title)}</b><span class="pval${warn ? ' pwarn' : ''}">${esc(val)}</span>${go}</button>`;
  const aboutMiss = sp.length && qa.filter(Boolean).length >= 2 ? 0 : 1, socMiss = ['website', 'gbp'].filter(k => !(m[k] || '').trim()).length + (['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin'].some(k => (m[k] || '').trim()) ? 0 : 1);
  return `${esOpen('about', he ? 'קצת עליכם' : 'About you', aboutMiss)}<p class="help" style="margin:0">${esc(he ? 'מופיע בעמוד שלכם, בפורמט שגוגל ועוזרי AI יודעים לצטט.' : 'Shown on your page, in a format Google and AI assistants can quote.')}</p>
  <div class="fld"><span class="lbl">${esc(he ? 'התמחויות' : 'Specialties')}${sp.length ? '' : NA}</span><div class="chips abspec" style="margin-top:6px">${SPEC[L].map((c, i) => `<button type="button" class="chip" aria-pressed="${sp.includes(SPEC.en[i])}" data-a="ab-sp" data-v="${esc(SPEC.en[i])}">${esc(c)}</button>`).join('')}</div></div>
  ${QA[L].map((q, i) => `<label class="fld"><span class="lbl">${esc(q)}${(qa[i] || '').trim() ? '' : NA}</span><textarea class="inp" id="ab-q${i}" rows="2" maxlength="280" placeholder="${esc(he ? 'משפט או שניים, במילים שלכם' : 'A sentence or two, in your own words')}">${esc(qa[i] || '')}</textarea></label>`).join('')}
  ${esClose}${esOpen('soc', he ? 'אתר ורשתות' : 'Website and socials', socMiss)}<p class="help" style="margin:0">${esc(he ? 'מופיעים כאייקונים בעמוד שלכם. השאירו ריק מה שלא רלוונטי.' : 'Shown as icons on your page. Leave out what you don\'t use.')}</p>
  ${SOC.map(k => `<label class="fld"><span class="lbl">${esc(SL[k][0])}${(m[k] || '').trim() || k !== 'website' && k !== 'gbp' ? '' : NA}</span><input class="inp" id="soc-${k}" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(SL[k][1])}" value="${esc(m[k] || '')}"></label>`).join('')}
  ${esClose}${esOpen('more', he ? 'עוד בעמוד שלכם' : 'More on your page', (iv ? 0 : 1) + (live >= 3 ? 0 : 1))}
  <div class="plist">${row('p-intro', w.v_inRow, iv ? '\u2713' : (he ? 'לא נוסף' : 'Not added'), !iv)}${row('go-listings', he ? 'נכסים באתר' : 'Listings live', live >= 3 ? '\u2713' : (he ? `${live} מתוך 3` : `${live} of 3`), live < 3)}${row('lb-open', he ? 'קישור חזרה לעמוד שלכם' : 'Link back to your page', '')}</div>${esClose}`;
}
function licField(w, v, req) {
  const m = S.me || {}, lic = String(v('license_no') || ''), ok = m.verified && m.license_no && lic === m.license_no && m.license_name, nf = S.licNF && S.licNF === lic;
  return `<div class="fld"><label class="lbl" for="lic">${esc(w.lic)}${S.admin ? ` <span class="opt">(${esc(w.optional)})</span>` : req}</label><input class="inp${nf ? ' bad' : ''}${ok ? ' good' : ''}" id="lic" name="license_no" value="${esc(lic)}" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="3104582">
  ${ok ? `<span class="help licok">${IC.check}<span>${esc(w.licOk)} <bdi>${esc(m.license_name)}${m.license_city ? ', ' + esc(m.license_city) : ''}</bdi>.</span></span>` : nf ? `<span class="help licbad">${esc(w.licNotFound.replace('{n}', lic))}</span><a class="help licmistake" href="${CFG.contact}">${esc(w.licMistake)}</a>` : `<span class="help">${esc(w.licHelp)}</span>`}</div>`;
}
function licSheet(res, lic) {
  const w = t();
  return new Promise(done => {
    S.licDone = done;
    sheet(`<h2 style="font-size:21px;font-weight:600;margin:2px 2px 6px">${esc(w.licYouH)}</h2><p class="help" style="font-size:15px;margin:0 2px 12px">${esc(w.licYouP.replace('{n}', lic))}</p>
    <div class="licme"><b dir="rtl">${esc(res.name || '')}</b><span>${esc([res.city, w.licActive].filter(Boolean).join(' · '))}</span></div>
    <p class="help" style="margin:12px 2px 14px">${esc(w.licYouNote)}</p>
    <div style="display:flex;flex-direction:column;gap:10px"><button class="btn pri big full" data-a="lic-yes">${esc(w.licYes)}</button><button class="btn ghost big full" data-a="lic-no">${esc(w.licNo)}</button></div>`);
  });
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
function photoNudge(w) {
  if (S.me?.headshot_url) return '';
  return `<div class="nudge"><span class="ava" style="width:48px;height:48px;flex:none">${IC.user}</span><div style="flex:1;min-width:0"><b>${esc(w.nudgeH)}</b><p>${esc(w.nudgeP)}</p></div><button class="btn pri sm" data-a="edit-details">${esc(w.nudgeB)}</button></div>`;
}
function hello(w) {
  const h = new Date().getHours(), he = S.lang === 'he', first = (S.me?.name || '').trim().split(/\s+/)[0] || '';
  const g = he ? (h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : 'ערב טוב') : (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
  return `<p class="hello">${esc(g)}${first ? ', ' + esc(first) : ''}</p>`;
}
function todayCards(live) {
  // 31 Dec (Yossi): stats instead of rows: big number, clear label under it, tap to open. Buyer and seller leads named as such;
  // listings that need something say what (a new post, or photos).
  const he = S.lang === 'he', nb = (S.breq || []).filter(r => r.st === 'new').length;
  const ns = isPro(S.me) ? (S.sell || []).filter(r => r.st === 'new').length : 0;
  const w = t(), np = live.filter(x => { const a = attnOf(x); return a && a !== w.m_noPh; }).length, nph = live.filter(x => attnOf(x) === w.m_noPh).length;
  const tile = (n, label, attrs) => `<button class="stt" ${attrs}><b>${n}</b><span>${esc(label)}</span></button>`;
  const out = [];
  if (nb) out.push(tile(nb, he ? (nb === 1 ? 'ליד חדש של קונה' : 'לידים חדשים של קונים') : (nb === 1 ? 'New buyer lead' : 'New buyer leads'), 'data-a="go-buyers"'));
  if (ns) out.push(tile(ns, he ? (ns === 1 ? 'ליד חדש של מוכר' : 'לידים חדשים של מוכרים') : (ns === 1 ? 'New seller lead' : 'New seller leads'), 'data-a="go-sellers"'));
  if (np) out.push(tile(np, he ? (np === 1 ? 'נכס בלי פוסט' : 'נכסים בלי פוסט') : (np === 1 ? 'Listing not posted yet' : 'Listings not posted yet'), 'data-a="go-attn"'));
  if (nph) out.push(tile(nph, he ? (nph === 1 ? 'נכס צריך תמונות' : 'נכסים צריכים תמונות') : (nph === 1 ? 'Listing needs photos' : 'Listings need photos'), 'data-a="go-attn"'));
  return out.length ? `<div class="stts">${out.join('')}</div>` : '';
}
function weekLine(st) {
  if (!(st.v + st.c + st.w)) return '';
  const he = S.lang === 'he';
  return `<p class="wkline">${esc(he ? `השבוע: ${st.v} צפיות · ${st.c} שיחות · ${st.w} וואטסאפ` : `This week: ${st.v} views · ${st.c} calls · ${st.w} WhatsApp`)}</p>`;
}
function vListings() {
  const w = t(), live = S.listings.filter(x => !x.is_draft), drafts = S.listings.filter(x => x.is_draft), f = S.filter, st = counts();
  if (!S.listings.length) return header() + `<main>${topSwitch(0)}<div class="ptitle"><h1>${esc(w.my_h)}</h1></div>${photoNudge(w)}
  <section class="card" style="padding:18px;display:flex;flex-direction:column;gap:12px;margin-top:4px"><h2 style="font-size:19px;font-weight:600;color:var(--ink)">${esc(w.em_h)}</h2><p style="font-size:15px;line-height:1.5;color:var(--t2)">${esc(w.em_p)}</p><a class="btn pri big full" href="#/add">${IC.plus}${esc(w.add_h)}</a><a class="btn ghost full" style="min-height:50px" href="#/import"><span style="color:#16A34A;display:flex">${IC.sheet}</span>${esc(w.csv)}</a><p class="help center" style="margin:0">${esc(w.csv_s)}</p></section></main>` + nav(0);
  const areas = [...new Set(live.map(x => x.neighborhood_id ? 'h' + x.neighborhood_id : x.city_id ? 'c' + x.city_id : null).filter(Boolean))];
  let L = live.filter(x => f.deal === 'all' ? true : f.deal === 'attn' ? !!attnOf(x) : f.deal === 'sold' ? x.status !== 'active' : x.status === 'active' && x.deal === f.deal);
  const qq = (f.q || '').trim().toLowerCase(); if (qq) L = L.filter(x => [addrLine(x), hoodName(x), cityName(x), x.title_en, x.title_he, x.headline, x.street].join(' ').toLowerCase().includes(qq));
  if (f.area !== 'all') L = L.filter(x => (x.neighborhood_id ? 'h' + x.neighborhood_id : 'c' + x.city_id) === f.area);
  const ts = x => new Date(x.published_at || x.created_at).getTime();
  L.sort({ new: (a, b) => ts(b) - ts(a), old: (a, b) => ts(a) - ts(b), hi: (a, b) => (b.price || 0) - (a.price || 0), lo: (a, b) => (a.price || 0) - (b.price || 0) }[f.sort]);
  const n = k => live.filter(x => k === 'attn' ? !!attnOf(x) : k === 'sold' ? x.status !== 'active' : x.status === 'active' && x.deal === k).length, many = live.length > 10;
  const chip = (k, label) => `<button class="chip" aria-pressed="${f.deal === k}" data-a="f-deal" data-v="${k}">${esc(label)}</button>`;
  const areaName = k => k[0] === 'h' ? pn(S.hoods.find(h => 'h' + h.id === k)) : pn(S.cities.find(c => 'c' + c.id === k));
  return header() + `<main>${topSwitch(0)}<div class="ptitle"><h1>${esc(w.my_h)}</h1></div>${todayCards(live)}${S.me?.hidden ? `<div class="hidbar">${IC.eyeOff}<span>${esc(w.hm_on)}</span><button data-a="hm-off">${esc(w.hm_back)}</button></div>` : photoNudge(w)}
  ${drafts.length ? (() => { const he = S.lang === 'he', go = `<span class="pgo">${he ? '‹' : '›'}</span>`;
    // Drafts (31 Dec, Yossi): one row that opens the Drafts page, so leftovers never push live listings down.
    return `<a class="card plist drrow" href="#/drafts"><span class="mi prow"><span class="drico">${IC.edit}</span><span class="vrt"><b>${esc(he ? `טיוטות · ${drafts.length}` : `Drafts · ${drafts.length}`)}</b></span>${go}</span></a>`; })() : ''}
  ${live.length ? `<div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h2 style="font-size:15px;font-weight:600;color:var(--ink)">${esc(w.nListings(L.length))}</h2><span style="display:flex;gap:4px">
  ${areas.length > 1 ? `<label class="btn sm" style="position:relative;padding:0 6px;border:0">${esc(f.area === 'all' ? w.allAreas : areaName(f.area))}${IC.chev}<select data-a="f-area" aria-label="${esc(w.allAreas)}" style="position:absolute;inset:0;opacity:0"><option value="all">${esc(w.allAreas)}</option>${areas.map(k => `<option value="${k}" ${f.area === k ? 'selected' : ''}>${esc(areaName(k))}</option>`).join('')}</select></label>` : ''}
  <label class="btn sm" style="position:relative;padding:0 6px;border:0">${esc({ new: w.newest, old: w.oldest, hi: w.priceHi, lo: w.priceLo }[f.sort])}${IC.chev}<select data-a="f-sort" aria-label="${esc(w.newest)}" style="position:absolute;inset:0;opacity:0">${[['new', w.newest], ['old', w.oldest], ['hi', w.priceHi], ['lo', w.priceLo]].map(([k, v]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label></span></div>
  ${live.length >= 6 ? `<label class="inp msearch">${IC.search}<input type="search" data-a="m-q" value="${esc(f.q || '')}" placeholder="${esc(w.m_search)}" aria-label="${esc(w.m_search)}"></label>` : ''}
  <div class="chips scroll">${chip('all', w.all + ' ' + live.length)}${n('sale') ? chip('sale', w.forSale + ' ' + n('sale')) : ''}${n('rent') ? chip('rent', w.forRent + ' ' + n('rent')) : ''}${n('attn') ? chip('attn', w.m_attn + ' ' + n('attn')) : ''}${n('sold') ? chip('sold', w.sold + ' ' + n('sold')) : ''}</div></div>` : ''}
  ${!L.length && live.length ? `<p class="help" style="text-align:center;padding:16px 0">${esc(w.m_none)}</p>` : ''}
  ${many ? `<div class="crows" style="display:flex;flex-direction:column">${L.map(x => crow(x)).join('')}</div>` : `<div class="lrows" style="display:flex;flex-direction:column;gap:10px">${L.map(x => rowCard(x, st.per[x.id])).join('')}</div>`}</main>` + nav(0);
}
// What needs the agent's attention on an active listing: no photos, or no post for two weeks.
// What needs the agent's attention on an active listing: no photos, or never posted on social (Yossi 31 Dec 22:15: no "days since" rule).
function attnOf(x) {
  const w = t(); if (x.status !== 'active') return '';
  if (!(x.photos || []).length) return w.m_noPh;
  return (S.posts || []).some(p => p.listing_id === x.id) ? '' : w.m_noPostEver;
}
function crow(x) {
  const w = t(), sold = x.status !== 'active', warn = attnOf(x), ph = x.main_photo_url || x.photos?.[0];
  const [sl, bg, fg] = sold ? [x.status === 'rented' ? w.rented : w.sold, '#FEE2E2', '#991B1B'] : [x.deal === 'rent' ? w.forRent : w.forSale, '#DCFCE7', '#166534'];
  return `<button class="crow" data-a="menu" data-id="${x.id}">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : `<span class="noph">${IC.img}</span>`}<span class="bd"><span class="a1"><b>${esc(addrLine(x))}</b><span class="spill" style="background:${bg};color:${fg}">${esc(sl)}</span>${offSite(x) ? `<span class="spill hid">${esc(t().tagHidden)}</span>` : ''}</span><span class="pr price">${esc(fmtPrice(x))}</span><span class="mt">${esc(metaLine(x))}</span>${warn ? `<span class="cwarn">${esc(warn)}</span>` : ''}</span></button>`;
}
const offSite = x => x.publish === false || !!S.me?.hidden;
function rowCard(x, p) {
  const w = t(), sold = x.status !== 'active';
  return `<article class="card lrow${offSite(x) ? ' is-hid' : ''}" data-a="menu" data-id="${x.id}"><span class="phw">${x.main_photo_url || x.photos?.[0] ? `<img class="ph" src="${esc(x.main_photo_url || x.photos[0])}" alt="" loading="lazy">` : `<span class="ph" style="display:flex;align-items:center;justify-content:center;color:#A8A29E">${IC.img}</span>`}<span class="phtag">${offSite(x) ? tag('hid', w.tagHidden) : sold ? tag('sold', x.status === 'rented' ? w.rented : w.sold) : tag('live', x.deal === 'rent' ? w.forRent : w.forSale)}</span></span>
  <div class="bd"><div style="display:flex;align-items:flex-start;gap:4px"><b class="price" style="flex:1;padding-top:2px">${esc(fmtPrice(x))}</b><button class="iconbtn" style="width:36px;height:36px;margin:-4px -2px -8px" aria-label="${esc(w.more)}" data-a="menu" data-id="${x.id}">${IC.dots}</button></div>
  <span class="addr" dir="auto">${esc(addrLine(x))}</span><span class="meta">${esc(metaLine(x))}</span>
  <span class="meta" style="color:var(--t4);margin-top:2px">${esc(sold ? (x.sold_at ? ago(x.sold_at) : '') : w.listed(ago(x.published_at || x.created_at)))}</span>
  ${(() => { const a = attnOf(x); return a ? `<span class="lwarn">${IC.warn || ''}${esc(a)}</span>` : ''; })()}
  ${(() => { const m = bFor(x), he = S.lang === 'he'; return m.length ? `<button class="lbuy" data-a="b-for" data-id="${x.id}">${esc(he ? (m.length === 1 ? 'קונה אחד מחפש נכס כזה' : `${m.length} קונים מחפשים נכס כזה`) : (m.length === 1 ? '1 buyer looking for a home like this' : `${m.length} buyers looking for homes like this`))}</button>` : ''; })()}
  <a class="btn ghost sm" style="align-self:flex-start;margin-top:4px" href="#/post/${x.id}">${IC.post}${esc(sold ? w.makeSold : w.makePost)}</a></div></article>`;
}
function vDrafts() {
  const w = t(), D = S.listings.filter(x => x.is_draft), he = S.lang === 'he', go = `<span class="pgo">${he ? '‹' : '›'}</span>`;
  if (!D.length) { setTimeout(() => go('#/listings')); return ''; }
  // Same grouped rows as the Drafts section on My listings (r30).
  return backHeader(w.draftsH) + `<main><div class="card plist">${D.map(x => `<a class="mi prow drow" href="#/edit/${x.id}"><span class="drth">${x.photos?.[0] ? `<img src="${esc(x.photos[0])}" alt="">` : IC.img}</span><span class="vrt"><b dir="auto">${esc((addrLine(x) !== '—' && addrLine(x)) || (he ? 'טיוטה בלי כתובת' : 'Untitled draft'))}</b><small>${esc(he ? 'עוד לא פורסם · להשלים ולפרסם' : 'Not published yet · Finish and publish')}</small></span>${go}</a>`).join('')}</div></main>`;
}

/* import from a spreadsheet: read in the browser, no AI, nothing stored but the drafts */
let xlsxP; const loadXlsx = () => xlsxP ||= new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/xlsx.min.js'; sc.onload = () => ok(window.XLSX); sc.onerror = no; document.head.appendChild(sc); });
const COLS = [['status', /status|סטטוס|מצב/i], ['deal', /deal|עסקה|sale.?rent|מכירה|השכרה/i], ['type', /type|סוג/i], ['street', /address|street|כתובת|רחוב/i], ['hood', /neigh|area|שכונה|אזור/i], ['city', /city|town|עיר|יישוב/i],
  ['rooms', /room|חדר/i], ['sqm', /sqm|size|m2|m²|מ"ר|מ״ר|שטח|גודל/i], ['floor', /floor|קומה/i], ['price', /price|asking|מחיר/i], ['excl', /exclusiv|בלעדי/i], ['notes', /note|desc|detail|הערות|תיאור|פרטים/i]];
function mapCols(head) { const m = {}; head.forEach((h, i) => { const t = String(h || '').trim(); if (!t || /owner|phone|commission|בעלים|טלפון|עמלה/i.test(t)) return; const c = COLS.find(([k, re]) => m[k] == null && re.test(t)); if (c) m[c[0]] = i; }); return m; }
function parsePrice(v) { const t = String(v ?? '').toLowerCase().replace(/[₪,\s]|ש"ח|ש״ח|nis/g, ''); if (!t) return null; const m = /^(\d+(?:\.\d+)?)(m|mil|million|מיליון)?/.exec(t); if (!m) return null; const n = parseFloat(m[1]) * (m[2] ? 1e6 : 1); return n > 0 ? Math.round(n) : null; }
const PTYPES = [[/garden|דירת גן/i, 'garden'], [/penthouse|פנטהאוז|פנטהאוס/i, 'penthouse'], [/duplex|דופלקס/i, 'duplex'], [/semi|דו.?משפחתי/i, 'semi'], [/cottage|קוטג/i, 'cottage'], [/house|villa|בית|וילה/i, 'house'], [/apart|flat|דירה/i, 'flat']];
const FEAT_WORDS = [[/sukkah|סוכה/i, 'sukkah_balcony'], [/mamad|safe.?room|ממ"ד|ממ״ד|ממד/i, 'safe_room'], [/storage|מחסן/i, 'storage'], [/shabbat elevator|elevator incl shabbat|מעלית שבת/i, 'shabbat_elevator'], [/elevator|מעלית/i, 'elevator'], [/garden|גינה/i, 'garden'], [/balcon|porch|מרפסת|rooftop|גג/i, 'balcony'], [/view|נוף/i, 'view'], [/a\/c|air.?con|מיזוג/i, 'ac'], [/accessib|נגיש/i, 'accessible'], [/furnished|מרוהט/i, 'furnished'], [/renovat|upgraded|משופץ|משודרג/i, 'renovated']];
const alias = s => String(s || '').replace(/ramat\s*beit\s*shemesh/i, 'RBS').replace(/\baleph\b/i, 'A').replace(/\bbet\b/i, 'B').replace(/\bgimm?el\b/i, 'Gimel').replace(/\bdal[ea]t\b|\bdaled\b/i, 'Daled');
function rowToForm(r, m) {
  const g = k => m[k] == null ? '' : String(r[m[k]] ?? '').trim(), notes = g('notes'), all = [g('type'), notes].join(' ');
  const F = { ...emptyForm(), aiText: '' };
  F.deal = /rent|השכר|שכירות/i.test(g('deal') + ' ' + g('price')) ? 'rent' : 'sale';
  F.property_type = (PTYPES.find(([re]) => re.test(g('type'))) || [, 'flat'])[1];
  const pr = parsePrice(g('price')); F.price = pr ?? ''; if (pr == null && /on request|לפי בקשה|בפנייה/i.test(notes)) F.price_hidden = true;
  const rm = parseFloat(g('rooms').replace(/[^\d.]/g, '')); F.rooms = isNaN(rm) ? '' : rm;
  const sq = parseFloat(g('sqm').replace(/[^\d.]/g, '')); F.size_sqm = isNaN(sq) ? '' : Math.round(sq);
  const fl = g('floor'); F.floor = /^(0|ground|entrance|קרקע|כניסה)/i.test(fl) ? 0 : /^\d+/.test(fl) ? parseInt(fl, 10) : F.property_type === 'garden' ? 0 : '';
  const city = matchPlace(g('city'), S.cities), hood = matchPlace(alias(g('hood')), S.hoods.filter(h => !city || h.city_id === city.id)) || matchPlace(g('hood'), S.hoods);
  if (hood) { F.neighborhood_id = hood.id; F.city_id = hood.city_id; } else if (city) F.city_id = city.id;
  const ad = g('street').replace(/\s*(apt|apartment|דירה)\s*\d+.*$/i, '').replace(/\/\d+.*$/, '').trim(), am = /^(.*?[^\d\s])\s+(\d+[A-Za-zא-ת]?)$/.exec(ad);
  if (am) { F.street = am[1]; F.house_no = am[2]; } else F.street = ad;
  FEAT_WORDS.forEach(([re, k]) => { if (re.test(all) && !F.features.includes(k) && !(k === 'elevator' && F.features.includes('shabbat_elevator')) && !(k === 'furnished' && F.deal !== 'rent')) F.features.push(k); });
  const pk = /(\d)\s*(parkings?|parking spots?|cars|חניות)|parking\s*(\d)/i.exec(all); F.parking = pk ? Math.min(3, +(pk[1] || pk[3])) : /parking|חניה/i.test(all) ? 1 : 0;
  F.ready_now = /immediate|available now|כניסה מיידית/i.test(all); F.exclusive = !!g('excl') && !/^(no|לא)$/i.test(g('excl'));
  const he = HEB.test(notes + g('street')); F.lang = he ? 'he' : 'en';
  F.description = /^sold\b|^נמכר/i.test(notes) ? '' : notes;
  const tn = { en: { flat: 'Apartment', garden: 'Garden apartment', penthouse: 'Penthouse', duplex: 'Duplex', cottage: 'Cottage', semi: 'Semi-detached house', house: 'House' }, he: { flat: 'דירה', garden: 'דירת גן', penthouse: 'פנטהאוז', duplex: 'דופלקס', cottage: 'קוטג׳', semi: 'דו-משפחתי', house: 'בית' } }[he ? 'he' : 'en'][F.property_type];
  const place = hood ? (he ? hood.name_he : hood.name_en) : (g('hood') || (city ? (he ? city.name_he : city.name_en) : ''));
  F.headline = (place ? (he ? `${tn} ב${place}` : `${tn} in ${place}`) : tn).slice(0, 60);
  const skip = /sold|pending|contract|נמכר|בחתימה|בתהליך/i.test(g('status')) ? 'sold' : (!g('street') && pr == null && isNaN(rm)) ? 'empty' : null;
  return { F, skip, on: true };
}
async function importFile(file) {
  const w = t(); S.imp = { step: 'reading', name: file.name }; render();
  try {
    const X = await loadXlsx(), wb = X.read(await file.arrayBuffer(), { type: 'array' }), rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' }).filter(r => r.some(c => String(c).trim()));
    const hi = rows.findIndex(r => Object.keys(mapCols(r)).length >= 3); if (hi < 0) throw new Error('no header');
    const m = mapCols(rows[hi]), items = rows.slice(hi + 1).map(r => rowToForm(r, m));
    const nrm = v => (v || '').toLowerCase().replace(/[^a-z0-9֐-׿]/g, ''), key = (st, no) => nrm(st) && (nrm(st) + '|' + String(no || '').trim()); const have = new Set(S.listings.map(l => key(l.street, l.house_no)).filter(Boolean));
    const byKey = new Map(S.listings.map(l => [key(l.street, l.house_no), l]).filter(([k]) => k));
    items.forEach(x => {
      if (x.skip) return; const old = byKey.get(key(x.F.street, x.F.house_no)); if (!old) { x.isNew = true; return; }
      const r = rowFromForm(x.F), ch = {};
      for (const f of ['price', 'rooms', 'size_sqm', 'floor', 'deal', 'property_type']) if (r[f] != null && r[f] !== '' && String(r[f]) !== String(old[f] ?? '')) ch[f] = r[f];
      if (Object.keys(ch).length) { x.upd = { id: old.id, ch, oldPrice: old.price }; x.on = true; } else { x.same = true; x.on = false; }
    });
    S.imp = { step: 'review', name: file.name, items: items.filter(x => !x.skip), left: items.filter(x => x.skip) };
    if (!S.imp.items.length) { S.imp.step = 'pick'; toast(w.i_none); }
  } catch (e) { console.error(e); S.imp = { step: 'pick' }; toast(w.i_bad); }
  render();
}
function vImport() {
  const w = t(), Im = S.imp || (S.imp = { step: 'pick' });
  const pick = (label, cls) => `<label class="btn ${cls}">${label}<input type="file" accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" data-a="imp-file" hidden></label>`;
  if (Im.step !== 'review') return backHeader(w.i_title) + `<main><section class="card" style="padding:22px 18px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
    <span class="imp-ic">${I('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M4 9h16M4 15h16M10 3v18"/>', 30)}</span>
    <h2 style="font-size:20px;font-weight:600;color:var(--ink)">${esc(w.i_h)}</h2><p style="font-size:15px;color:var(--t2);line-height:1.5">${esc(w.i_p)}</p>
    ${Im.step === 'reading' ? `<span class="btn pri big full" aria-busy="true"><span class="spin sm"></span>${esc(w.i_reading)}</span>` : pick(IC.plus + esc(w.i_pick), 'pri big full')}
    <p class="help" style="line-height:1.5">${esc(w.i_note)}</p></section></main>`;
  const on = Im.items.filter(x => x.on).length;
  const card = (x, i) => { const r = rowFromForm(x.F), M = missingOf(x.F), need = Object.keys(M).map(k => w.i_needs[k]).filter(Boolean);
    return `<label class="card irow"><input type="checkbox" ${x.on ? 'checked' : ''} data-a="imp-on" data-i="${i}"><div class="bd"><b class="price">${esc(fmtPrice(r) || '—')}</b><span class="addr" dir="auto">${esc(x.F.headline)}</span><span class="meta">${esc([addrLine(r) !== '—' ? addrLine(r) : '', metaLine(r)].filter(Boolean).join(' · '))}</span>${x.upd ? `<span class="spill upd">${esc(x.upd.ch.price != null ? w.i_updP(fmtPrice({ ...rowFromForm(x.F), price: x.upd.oldPrice }), fmtPrice(rowFromForm(x.F))) : w.i_upd)}</span>` : x.same ? `<span class="spill same">${esc(w.i_same)}</span>` : x.isNew ? `<span class="spill new">${esc(w.i_new)}</span>` : ''}${x.same || x.upd ? '' : need.length ? `<span class="need">${IC.warn}${esc(w.i_need + ': ' + need.join(', '))}</span>` : ''}</div></label>`; };
  const nNew = Im.items.filter(x => x.on && !x.upd).length, nUpd = Im.items.filter(x => x.on && x.upd).length;
  return backHeader(w.i_title) + `<main><div class="npnote blue">${I('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/><path d="M20 4v5h-5M4 20v-5h5"/>', 20)}<span>${esc(w.i_again)}</span></div><div class="ptitle"><h1>${esc(w.i_found(Im.items.length))}</h1><p>${esc(w.i_tip)}</p></div>
  ${Im.left.length ? `<div class="card" style="padding:12px 14px;font-size:15px;color:var(--t2)">${esc(w.i_left(Im.left.length, [...new Set(Im.left.map(x => w.i_why[x.skip]))].join(', ')))}</div>` : ''}
  <div style="display:flex;flex-direction:column;gap:10px">${Im.items.map(card).join('')}</div>
  <div style="display:flex;justify-content:center;margin-top:4px">${pick(esc(w.i_other), 'linkbtn')}</div></main>
  <div class="bottombar"><div class="in"><button class="btn pri full" data-a="imp-create" ${on && !Im.busy ? '' : 'disabled'}>${Im.busy ? '<span class="spin sm"></span>' : ''}${esc(nUpd ? w.i_go(nNew, nUpd) : w.i_create(on))}</button></div></div>`;
}
async function importCreate() {
  const w = t(), Im = S.imp, go1 = Im.items.filter(x => x.on); Im.busy = true; render();
  try {
    const ups = go1.filter(x => x.upd); for (const x of ups) replaceListing(await db.update(x.upd.id, x.upd.ch));
    const news = go1.filter(x => !x.upd);
    for (const x of news) { const r = rowFromForm(x.F), L = x.F.lang === 'he' ? 'he' : 'en'; const row = { ...r, agent_id: S.me.id, is_draft: true, source: 'sheet' }; row['title_' + L] = x.F.headline; row['description_' + L] = x.F.description || null; S.listings.unshift(await db.insert(row)); }
    S.imp = null; go(news.length ? '#/drafts' : '#/listings'); setTimeout(() => toast([news.length ? w.i_done(news.length) : '', ups.length ? w.i_updDone(ups.length) : ''].filter(Boolean).join(' · '), 4000), 50);
  } catch (e) { console.error(e); Im.busy = false; render(); toast(w.err); }
}

/* form */
const emptyForm = () => ({ id: null, deal: 'sale', property_type: 'flat', price: '', price_hidden: false, rooms: '', size_sqm: '', floor: '', city_id: '', neighborhood_id: '', street: '', house_no: '', features: [], exclusive: false, ready_now: false, parking: 0, headline: '', description: '', photos: [], is_draft: true, status: 'active', entry_date: '', condition: '', balcony_sqm: '', garden_sqm: '', air_dirs: [], parking_type: '', arnona: '', vaad: '', mdOpen: undefined, aiText: '', filled: false, aiMsg: '', dup: null, dupOk: false, missing: null, busy: '', uploading: 0 });
function formFrom(x) { return { ...emptyForm(), id: x.id, deal: x.deal, property_type: x.property_type || 'flat', price: x.price ?? '', price_hidden: !!x.price_hidden, rooms: x.rooms ?? '', size_sqm: x.size_sqm ?? '', floor: x.floor ?? '', city_id: x.city_id ?? '', neighborhood_id: x.neighborhood_id ?? '', street: x.street || '', house_no: x.house_no || '', features: (x.features || []).slice(), exclusive: !!x.exclusive, ready_now: !!x.ready_now, parking: x.parking || 0, headline: (S.lang === 'he' ? x.title_he : x.title_en) || x.headline || '', description: (S.lang === 'he' ? x.description_he : x.description_en) || x.description || '', photos: (x.photos || []).slice(), is_draft: x.is_draft, status: x.status, dupOk: true, slug: x.slug, entry_date: x.entry_date ? String(x.entry_date).slice(0, 7) : '', condition: x.condition || '', balcony_sqm: x.balcony_sqm ?? '', garden_sqm: x.garden_sqm ?? '', air_dirs: (x.air_dirs || []).slice(), parking_type: x.parking_type || '', arnona: x.arnona ?? '', vaad: x.vaad ?? '' }; }
const fmtNum = v => v === '' || v == null ? '' : Number(String(v).replace(/[^\d]/g, '') || 0).toLocaleString('en-US');
function vForm() {
  const w = t(), F = S.form, editing = F.id && !F.is_draft;
  if (F.missing) { const now = missingOf(F); for (const k in F.missing) if (!now[k]) delete F.missing[k]; if (!Object.keys(F.missing).length) F.missing = null; }
  const M = F.missing || {};
  const hoods = S.hoods.filter(h => !F.city_id || h.city_id == F.city_id);
  const req = `<span class="req">${esc(w.required)}</span>`, opt = `<span class="req">${esc(w.optTag)}</span>`;
  const bad = k => M[k] ? ' bad' : '', ferr = k => M[k] ? `<span class="ferr">${esc(w['e_' + k])}</span>` : '';
  const fsel = (name, opts, val, k) => `<select class="inp${bad(k)}" name="${name}" data-f="${name}"><option value="">${esc(w.choose)}</option>${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const recording = F.busy === 'rec', reading = F.busy === 'ai';
  const showFloor = !NO_FLOOR.includes(F.property_type) && F.property_type !== 'garden';
  const feats = FEAT_KEYS.filter(k => !COL_FEATS.includes(k) && !HIDDEN_FEATS.includes(k) && (!RENT_ONLY.includes(k) || F.deal === 'rent')).sort((a, b) => w.feats[a].localeCompare(w.feats[b], S.lang));
  const isOn = k => COL_FEATS.includes(k) ? !!F[k] : F.features.includes(k);
  const ai = editing ? '' : `
    <h2 style="display:flex;align-items:center;gap:8px"><span style="color:var(--blue);display:flex">${IC.ai}</span><span>${esc(w.ai_h)}${opt}</span></h2>
    ${recording ? `<div class="recbar"><span class="dot"></span><span style="flex:none;display:flex;flex-direction:column;gap:2px"><span class="recl">${esc(w.listening)}</span><span class="tm" data-rectime>0:00</span></span><canvas data-wave width="300" height="68"></canvas></div>
    <div class="grid2" style="gap:8px"><button class="btn soft" data-a="rec-cancel">${esc(w.cancelRec)}</button><button class="btn rec" data-a="rec-stop">${IC.check}${esc(w.stop)}</button></div>` : `
    <p class="help" style="margin-top:-6px">${esc(w.aiHelp)}</p>
    <div class="aibox"><textarea data-f="aiText" rows="4" placeholder="${esc(w.aiPh)}" aria-label="${esc(w.ai_h)}">${esc(F.aiText)}</textarea>
    <div class="aitools"><button class="aitool" data-a="rec" aria-label="${esc(w.record)}" title="${esc(w.record)}">${IC.mic}</button><button class="aisend" data-a="fill" aria-label="${esc(w.send)}" title="${esc(w.send)}" ${F.busy ? 'disabled' : ''}>${reading ? '<span class="spin" style="width:18px;height:18px;border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>' : I('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 20)}</button></div></div>
    ${F.filled ? `<p class="okline">${IC.check}${esc(F.photos.length ? w.filled : w.filledPh)}</p>` : ''}${F.aiMsg ? `<p class="err" role="alert">${esc(F.aiMsg)}</p>` : ''}`}
    ${editing ? '' : '<div class="divider"></div>'}`;
  const photos = `<h2>${esc(w.photos)}${req}</h2>${F.photos.length > 1 ? `<p class="help" style="margin-top:-8px">${esc(w.photosHelp)}</p>` : ''}<div class="photos">${F.photos.map((u, i) => `<div class="pt ${i === 0 ? 'main' : ''}" data-ph="${i}"><img src="${esc(u)}" alt="" draggable="false"><button class="x" aria-label="Remove" data-a="ph-del" data-i="${i}">${IC.x}</button>${i === 0 ? `<span class="mk">${esc(w.main)}</span>` : ''}</div>`).join('')}${Array.from({ length: F.uploading }, () => `<div class="pt"><span class="up">${esc(w.uploading)}</span></div>`).join('')}<label class="pt add" ${M.photos ? 'style="border-color:var(--red)"' : ''}><span aria-label="${esc(w.addPhotos)}" style="display:flex">${I('<path d="M12 5v14M5 12h14"/>', 28)}</span><input type="file" accept="image/*" multiple data-a="photos" hidden></label></div>${ferr('photos')}`;
  const lv = F.id ? S.videos.find(v => v.listing_id === F.id && v.kind === 'listing') : null;
  const vsec = `<section class="fcard"><h2>${esc(w.fv_h)}${opt}</h2>${F.video || lv ? `<div style="display:flex;gap:12px;align-items:center"><span class="vth" style="width:72px;flex:none">${(F.video ? F.video.poster : lv.poster_url) ? `<img src="${esc(F.video ? F.video.poster : lv.poster_url)}" alt="">` : ''}<span class="tm" dir="ltr">${fmtDur(F.video ? F.video.dur : lv.duration_s)}</span></span><span style="flex:1;display:flex;flex-direction:column;gap:6px"><b style="font-size:15px;color:var(--ink)">${esc(F.video ? w.fv_att : w.fv_saved)}</b><span style="display:flex;gap:14px"><label class="linkbtn" style="position:relative">${esc(w.fv_chg)}<input type="file" accept="video/*" data-a="fv-file" style="position:absolute;inset:0;opacity:0"></label><button class="linkbtn" style="color:var(--red)" data-a="fv-rm" data-id="${lv ? lv.id : ''}">${esc(w.fv_rm)}</button></span></span></div>` : `<p class="help" style="margin-top:-6px">${esc(w.fv_p)}</p><div class="grid2" style="gap:8px"><button class="btn ghost" style="min-height:46px" data-a="fv-rec">${IC.vid}${esc(w.fv_rec)}</button><label class="btn ghost" style="min-height:46px;position:relative">${IC.img}${esc(w.fv_up)}<input type="file" accept="video/*" data-a="fv-file" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>`}</section>`;
  // AI first (mock 22 Dec): a new listing opens with only the AI box; the form opens after filling, or by hand.
  if (!editing && !F.filled && !F.manual && !meaningful(F)) {
    const G = S.lang === 'he' ? { h: 'תארו את הנכס', p: 'הדביקו טקסט או קישור, או הקליטו את עצמכם.', ph: 'לדוגמה: דירת 4 חדרים ברמב״ש א׳, נחל דולב 21, קומה 2 עם מעלית וממ״ד. 2,650,000 ₪.', or: 'או', manual: 'מילוי הטופס בעצמכם' }
      : { h: 'Describe the property', p: 'Paste text or a link, or record yourself.', ph: 'e.g. 4-room apartment in RBS A, Nachal Dolev 21, 2nd floor, elevator, safe room. ₪2,650,000.', or: 'or', manual: 'Fill in the form yourself' };
    const body = recording ? `<div class="recbar"><span class="dot"></span><span style="flex:none;display:flex;flex-direction:column;gap:2px"><span class="recl">${esc(w.listening)}</span><span class="tm" data-rectime>0:00</span></span><canvas data-wave width="300" height="68"></canvas></div><div class="grid2" style="gap:8px"><button class="btn soft" data-a="rec-cancel">${esc(w.cancelRec)}</button><button class="btn rec" data-a="rec-stop">${IC.check}${esc(w.stop)}</button></div>`
      : `<div class="aibox aig-box"><textarea data-f="aiText" rows="6" placeholder="${esc(G.ph)}" aria-label="${esc(G.h)}">${esc(F.aiText)}</textarea>
      <div class="aitools"><button class="aitool" data-a="rec" aria-label="${esc(w.record)}" title="${esc(w.record)}">${IC.mic}</button><button class="aisend" data-a="fill" aria-label="${esc(w.send)}" title="${esc(w.send)}" ${F.busy ? 'disabled' : ''}>${reading ? '<span class="spin" style="width:18px;height:18px;border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>' : I('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 20)}</button></div></div>${F.aiMsg ? `<p class="err" role="alert">${esc(F.aiMsg)}</p>` : ''}`;
    return backHeader(F.forPost ? w.np_h : w.add_h, (!F.forPost && SITE_BACK) || S.backTo || '#/listings') + `<main class="aig">
    ${F.forPost ? `<div class="npnote">${I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', 20)}<span>${esc(w.np_note)}</span></div>` : ''}
    <section class="aig-card"><div class="aig-h"><span class="aig-i">${IC.ai}</span><div><h2>${esc(G.h)}</h2><p>${esc(G.p)}</p></div></div>${body}</section>
    <div class="aig-or"><button class="aig-ml" data-a="manual">${esc(G.manual)}</button></div></main>`;
  }
  return backHeader(F.forPost ? w.np_h : editing ? w.edit_h : w.add_h, (!F.forPost && !editing && SITE_BACK) || S.backTo || '#/listings').replace('</h1>', `</h1><span class="savest" data-savestate aria-live="polite"></span>${editing ? `<span class="dlive">${esc(w.d_live)}</span><button class="btn ghost dact" data-a="view" data-id="${F.id}">${IC.out}${esc(w.view)}</button>` : ''}<button class="btn pri dact" data-a="dpublish" ${F.busy === 'pub' ? 'disabled' : ''}>${esc(editing ? w.saveChanges : w.publish)}</button>`) + `<aside class="dprev">${dPrev(F)}</aside><main style="gap:16px;padding-bottom:170px">
  ${F.forPost ? `<div class="npnote">${I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', 20)}<span>${esc(w.np_note)}</span></div>` : ''}
  ${editing ? '' : F.filled && !F.aiOpen ? `<div class="aidone"><span class="aidone-i">${IC.check}</span><div class="aidone-b"><b>${esc(S.lang === 'he' ? 'מילאנו את הטופס ממה שכתבתם' : 'We filled in the form from your text')}</b><p class="aidone-t">${esc(F.aiText || '')}</p><button data-a="ai-open">${esc(S.lang === 'he' ? 'עריכת הטקסט' : 'Edit text')}</button></div></div>` : `<section class="fcard aicard">${ai.replace(/<div class="divider"><\/div>\s*$/, '')}</section>`}
  <section class="fcard">${photos}</section>
  ${vsec}
  ${F.dup && !F.dupOk ? `<section class="warn"><p>${esc(w.dup(addrLine(F.dup), roomsTxt(F.dup.rooms), fmtPrice(F.dup), ago(F.dup.created_at)))}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ghost sm" href="#/edit/${F.dup.id}">${esc(w.openThat)}</a><button class="btn ghost sm" data-a="dup-ok">${esc(w.different)}</button></div></section>` : ''}
  <section class="fcard"><h2>${esc(w.detailsH)}</h2>
  <div class="seg" style="grid-template-columns:1fr 1fr"><button aria-pressed="${F.deal === 'sale'}" data-a="deal" data-v="sale">${esc(w.forSale)}</button><button aria-pressed="${F.deal === 'rent'}" data-a="deal" data-v="rent">${esc(w.forRent)}</button></div>
  <div class="fld" style="gap:2px"><label class="switch"><input type="checkbox" data-a="feat" data-v="exclusive" ${F.exclusive ? 'checked' : ''}><span>${esc(w.exclL)}</span></label></div>
  <label class="fld"><span class="lbl">${esc(w.type)}${req}</span>${fsel('property_type', PTYPE_KEYS.map(k => [k, w.ptypes[k]]), F.property_type, 'type')}</label>
  <div class="fld"><label class="lbl" for="f-price">${esc(w.price)}${req}</label><div class="inp pfx${bad('price')}"><span>₪</span><input id="f-price" data-f="price" inputmode="numeric" dir="ltr" value="${esc(fmtNum(F.price))}"></div>${ferr('price')}
  <label class="switch"><input type="checkbox" data-a="price-hide" ${F.price_hidden ? 'checked' : ''}><span>${esc(w.priceHide)}</span></label>${F.price_hidden ? `<span class="help">${esc(w.priceHideHelp)}</span>` : ''}</div>
  <div class="grid2" style="grid-template-columns:repeat(${showFloor ? 3 : 2},minmax(0,1fr));align-items:start">
  <label class="fld"><span class="lbl" style="white-space:nowrap">${esc(w.roomsL)}</span>${fsel('rooms', withVal(ROOM_OPTS, F.rooms).map(v => [v, v]), F.rooms, 'rooms').replace('<select ', '<select dir="ltr" ').replace('<option value="">' + esc(w.choose) + '<', '<option value=""><')}${ferr('rooms')}</label>
  <label class="fld"><span class="lbl" style="white-space:nowrap">${esc(w.size)}</span><input class="inp${bad('size')}" data-f="size_sqm" inputmode="numeric" dir="ltr" value="${esc(F.size_sqm)}">${ferr('size')}</label>
  ${showFloor ? `<label class="fld"><span class="lbl" style="white-space:nowrap">${esc(w.floorL)}</span>${fsel('floor', withVal(FLOOR_OPTS, F.floor).map(v => [v, +v === 0 ? '0 (' + w.groundShort + ')' : v]), F.floor, 'floor').replace('<select ', '<select dir="ltr" ').replace('<option value="">' + esc(w.choose) + '<', '<option value=""><')}${ferr('floor')}</label>` : ''}</div>${(() => { const h = [S.lang === 'en' ? w.roomsHelp : '', showFloor ? w.floorHelp : ''].filter(Boolean); return h.length ? `<span class="help" style="margin-top:-6px">${h.map(esc).join('<br>')}</span>` : ''; })()}
  <div class="fld"><span class="lbl">${esc(w.parkingL)}</span><div class="seg" style="grid-template-columns:repeat(4,1fr)">${[[0, w.none], [1, '1'], [2, '2'], [3, '3+']].map(([v, l]) => `<button aria-pressed="${(F.parking || 0) === v || (v === 3 && F.parking > 3)}" data-a="parking" data-v="${v}">${esc(l)}</button>`).join('')}</div></div></section>
  <section class="fcard"><h2>${esc(w.sLoc)}</h2>
  <label class="fld"><span class="lbl">${esc(w.city)}${req}</span>${fsel('city_id', S.cities.map(c => [c.id, pn(c)]), F.city_id, 'city')}${ferr('city')}</label>
  ${hoods.length && F.city_id ? `<label class="fld"><span class="lbl">${esc(w.area)}${req}</span>${fsel('neighborhood_id', hoods.map(h => [h.id, pn(h)]), F.neighborhood_id, 'hood')}${ferr('hood')}</label>` : ''}
  <div style="display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:12px">
  <label class="fld"><span class="lbl">${esc(w.street)}${req}</span><input class="inp${bad('street')}" data-f="street" value="${esc(F.street)}" autocomplete="off" dir="auto">${ferr('street')}</label>
  <label class="fld"><span class="lbl">${esc(w.houseNo)}</span><input class="inp" data-f="house_no" value="${esc(F.house_no)}" inputmode="text" maxlength="12" dir="ltr" autocomplete="off"></label></div>
</section>
  <section class="fcard"><h2>${esc(w.textH)}</h2><label class="fld"><span class="lbl" style="display:flex;align-items:baseline"><span style="flex:1">${esc(w.headline)}</span><span class="cnt" data-hlcount>${F.headline.length}/60</span></span><input class="inp" data-f="headline" maxlength="60" value="${esc(F.headline)}" placeholder="${esc(w.headlinePh)}" dir="auto"></label>
  <label class="fld"><span class="lbl">${esc(w.desc)}${opt}</span><textarea class="inp" data-f="description" rows="4" dir="auto">${esc(F.description)}</textarea><span class="help">${esc(w.descHelp)}</span></label></section>
  <section class="fcard"><h2>${esc(w.moreH)}${opt}</h2><div class="feat">${feats.map(k => `<button class="chip ichip" aria-pressed="${isOn(k)}" data-a="feat" data-v="${k}">${FICON[k] ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FICON[k]}</svg>` : ''}${esc(w.feats[k])}</button>`).join('')}</div>${mdSection(F, w)}</section>
  ${F.missing ? `<p class="err" data-sum style="display:flex;align-items:center;gap:8px">${IC.warn}${esc(w.need)}</p>` : ''}
  </main><div class="bottombar">${editing ? '' : `<div class="morecue"><button data-a="more-below">${esc(w.moreCue)}${I('<path d="M12 5v14M6 13l6 6 6-6"/>', 18)}</button></div>`}<div class="in"><button class="btn pri big full" data-a="publish" ${F.busy === 'pub' ? 'disabled' : ''}>${esc(editing ? w.saveChanges : w.publish)}</button>${editing ? '' : `<p class="help center" style="font-size:15px">${esc(w.publishHelp)}</p>`}</div></div>`.replace('</main>', `${!F.id && !F.forPost ? `<a class="csvrow" href="#/import"><span style="color:#16A34A;display:flex">${IC.sheet}</span><span style="flex:1;display:flex;flex-direction:column"><b>${esc(w.csv_row)}</b><small>${esc(w.csv_rowS)}</small></span><span class="go">${esc(w.csv_go)}</span></a>` : ''}</main>`);
}
// Computer layout (Yossi 21 Dec): live preview of the website listing next to the form.
function dPrev(F) {
  const w = t(); let x; try { x = { ...rowFromForm(F), photos: F.photos || [] }; } catch { return ''; }
  const facts = [x.rooms != null ? `<b>${x.rooms}</b> ${esc(w.rooms)}` : '', x.size_sqm ? `<b>${x.size_sqm}</b> ${esc(w.sqm)}` : '', x.floor != null && !NO_FLOOR.includes(x.property_type) ? esc(+x.floor === 0 ? w.ground : w.floor + ' ' + x.floor) : ''].filter(Boolean).join(' · ');
  const where = [streetLine(x), hoodName(x), cityName(x)].filter(Boolean).join(', ');
  return `<span class="dph">${IC.eye}${esc(w.d_prev)}</span><div class="card lcard">${x.photos[0] ? `<img src="${esc(x.photos[0])}" alt="">` : ''}<div class="bd"><span class="lab ${x.deal === 'rent' ? 'rent' : ''}">${esc(x.deal === 'rent' ? w.forRent : w.forSale)}</span><b class="price" style="font-size:24px">${x.price ? esc(fmtPrice(x)) : '₪'}</b><span style="font-size:15px;color:var(--t2)">${facts}</span><span style="font-size:15px;color:var(--t3)">${esc(where)}</span></div></div>
  ${F.id && !F.is_draft ? `<a class="btn ghost full" href="#/post/${F.id}" style="min-height:46px">${IC.post}${esc(w.makePost)}</a>` : ''}<p class="help" style="margin:0">${esc(w.d_note)}</p>`;
}
function updPrev() { const p = $('.dprev'); if (p && S.form && innerWidth >= 1100) p.innerHTML = dPrev(S.form); }
function mdSection(F, w) {
  const filled = !!(F.entry_date || F.condition || F.balcony_sqm !== '' || F.garden_sqm !== '' || (F.air_dirs || []).length || F.parking_type || F.arnona !== '' || F.vaad !== '');
  const open = F.mdOpen ?? filled;
  if (!open) return `<button class="mdmore" data-a="md-open">${I('<path d="M12 5v14M5 12h14"/>', 16)}${esc(w.md_more)}</button>`;
  const num = (k, label, pfx) => `<label class="fld"><span class="lbl">${esc(label)}</span>${pfx ? `<span class="inp pfx"><span>₪</span><input data-f="${k}" inputmode="numeric" maxlength="6" dir="ltr" value="${esc(F[k] ?? '')}"></span>` : `<input class="inp" data-f="${k}" inputmode="numeric" maxlength="5" dir="ltr" value="${esc(F[k] ?? '')}">`}</label>`;
  const chipRow = (a, map, on) => `<div class="feat">${Object.entries(map).map(([k, l]) => `<button class="chip" aria-pressed="${on(k)}" data-a="${a}" data-v="${k}">${esc(l)}</button>`).join('')}</div>`;
  return `<div class="mdbox">
  <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:end" class="mdgrid"><label class="fld"><span class="lbl">${esc(w.md_entry)}</span><input class="inp" type="month" data-f="entry_date" value="${esc(F.entry_date || '')}" dir="ltr"></label>
  <label class="fld"><span class="lbl">${esc(w.md_ptype)}</span><select class="inp" data-f="parking_type"><option value="">${esc(w.choose)}</option>${Object.entries(w.md_ptypes).map(([k, l]) => `<option value="${k}" ${F.parking_type === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
  ${num('balcony_sqm', w.md_balc)}${num('garden_sqm', w.md_gard)}${num('arnona', w.md_arn, true)}${num('vaad', w.md_vaad, true)}</div>
  <div class="fld"><span class="lbl">${esc(w.md_cond)}</span>${chipRow('md-cond', w.md_conds, k => F.condition === k)}</div>
  <div class="fld"><span class="lbl">${esc(w.md_air)}</span>${chipRow('md-air', w.md_dirs, k => (F.air_dirs || []).includes(k))}</div><button class="mdmore" data-a="md-close">${I('<path d="M5 12h14"/>', 16)}${esc(w.md_less)}</button></div>`;
}
function vLive(id, mode) {
  const w = t(), x = S.listings.find(l => l.id === id); if (!x) { setTimeout(() => go('#/listings')); return ''; }
  const facts = [x.rooms != null ? `<b style="font-weight:600;color:var(--ink)">${x.rooms}</b> ${esc(w.rooms)}` : '', x.size_sqm ? `<b style="font-weight:600;color:var(--ink)">${x.size_sqm}</b> ${esc(w.sqm)}` : '', x.floor != null && x.floor !== '' && !NO_FLOOR.includes(x.property_type) ? esc(+x.floor === 0 ? w.ground : w.floor + ' ' + x.floor) : ''].filter(Boolean).join(' · ');
  const upd = mode === 'updated';
  const where = [streetLine(x), hoodName(x), cityName(x)].filter(Boolean).join(', ');
  return `<header class="top"><div class="row back"><a class="iconbtn" href="#/listings" aria-label="${esc(w.back)}">${IC.x}</a><h1 style="font-size:17px;font-weight:600;color:var(--t2)">${esc(w.back)}</h1></div></header><main style="padding:24px 20px 48px;gap:14px"><div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><span class="celeb" data-celeb><span class="okpop" style="width:60px;height:60px;border-radius:50%;background:#DCFCE7;display:flex;align-items:center;justify-content:center;color:var(--green)">${IC.big}</span></span><h1 style="font-size:28px;font-weight:600;color:var(--ink)">${esc(upd ? w.updated_h : w.live_h)}</h1><p style="font-size:15px;color:var(--t3)">${esc(upd ? w.updated_p : w.live_p)}</p></div>
  <div class="onddrow"><span>${esc(w.onDD)}</span><span aria-hidden="true">·</span><button class="link" data-a="view" data-id="${x.id}">${esc(w.onDDView)}</button></div>
  <div class="card lcard">${x.photos?.[0] ? `<img src="${esc(x.photos[0])}" alt="">` : ''}<div class="bd"><span class="lab ${x.deal === 'rent' ? 'rent' : ''}">${esc(x.deal === 'rent' ? w.forRent : w.forSale)}<span> · ${esc(w.listed(ago(x.published_at)))}</span></span><b class="price" style="font-size:28px">${esc(fmtPrice(x))}</b>${x.headline ? `<span class="hl">${esc(x.headline)}</span>` : ''}<span style="font-size:17px;color:var(--t2)">${facts}</span><span style="font-size:17px;color:var(--t3)">${esc(where)}</span></div></div>
  <h2 style="font-size:20px;font-weight:600;color:var(--ink);text-align:center;margin-top:14px;line-height:1.35">${esc(w.postQ)}</h2>
  <a class="btn pri big full" href="#/post/${x.id}">${IC.post}${esc(w.makePost)}</a>
  <a class="btn ghost full" href="#/add" style="min-height:48px">${IC.plus}${esc(w.another)}</a>
  <div class="livelinks" style="margin-top:4px"><button data-a="view" data-id="${x.id}">${IC.eye}${esc(w.view)}</button><span aria-hidden="true">·</span><button data-a="copy" data-id="${x.id}">${IC.link}${esc(w.copy)}</button></div></main>`;
}
function vPosts() { const w = t(); return header() + `<main>${topSwitch(1)}<div class="ptitle"><h1>${esc(w.posts_h)}</h1></div>${S.posts.length ? vPostsGrid() : `<section class="card" style="padding:18px;display:flex;flex-direction:column;gap:12px;margin-top:4px"><h2 style="font-size:19px;font-weight:600;color:var(--ink)">${esc(w.ps_emH)}</h2><p style="font-size:15px;line-height:1.5;color:var(--t2)">${esc(w.posts_soon)}</p><button class="btn pri big full" data-a="c-post">${IC.plus}${esc(w.p_title)}</button></section>`}</main>` + nav(1); }

function plSection(w, m, inSheet) {
  const k = S.pl?.k || m.post_link || 'dd', site = S.pl?.site ?? m.website ?? '';
  const opt = (v, label, sub) => `<button class="plopt" role="radio" aria-checked="${k === v}" data-a="pl-set" data-v="${v}"><span class="rdo"></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:start"><b>${esc(label)}${v !== 'dd' ? `<span class="pro-t">${esc(w.proT)}</span>` : ''}</b>${sub ? `<span dir="ltr" style="text-align:start">${esc(sub)}</span>` : ''}</span></button>`;
  const inner = `${opt('dd', w.plDD, 'diradeals.com/' + (m.slug || ''))}
  ${opt('web', w.plWeb, S.pl?.k === 'web' ? '' : (m.website || '').replace(/^https?:\/\//i, ''))}
  ${S.pl?.k === 'web' ? `<div style="display:flex;gap:8px;padding:2px 0 8px 30px"><input class="inp" id="pl-site" data-a="pl-site" inputmode="url" autocomplete="url" dir="ltr" placeholder="${esc(w.plWebPh)}" value="${esc(site)}" style="flex:1;min-width:0"><button class="btn pri" data-a="pl-save">${esc(w.save)}</button></div>` : ''}
  ${opt('none', w.plNone, '')}
  <span class="help" style="margin-top:6px">${esc(w.plHelp)} ${esc(w.plPro)}</span>`;
  if (inSheet) return `<div style="display:flex;flex-direction:column" role="radiogroup" aria-label="${esc(w.plH)}">${inner}</div>`;
  return `<section style="display:flex;flex-direction:column;gap:8px"><span class="sec-h">${esc(w.plH)}</span><div class="card" style="padding:6px 14px 12px;display:flex;flex-direction:column" role="radiogroup" aria-label="${esc(w.plH)}">${inner}</div></section>`;
}
// Picking an option updates the open sheet in place, so it never slides in again or jumps.
function plSheet() { const w = t(), open = document.querySelector('.sheet:not(.closing) [data-plbody]'); if (open) { open.innerHTML = plSection(w, S.me, true); return; } sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 4px">${esc(w.plH)}</h2><div data-plbody>${plSection(w, S.me, true)}</div>`); }
const SOC = ['website', 'gbp', 'instagram', 'facebook', 'youtube', 'tiktok', 'linkedin'];
function socSheet() {
  const he = S.lang === 'he', m = S.me;
  const L = { instagram: ['Instagram', he ? 'שם משתמש או קישור' : 'Username or link'], facebook: ['Facebook', he ? 'קישור לעמוד או לפרופיל' : 'Page or profile link'], youtube: ['YouTube', he ? 'שם הערוץ או קישור' : 'Channel name or link'], tiktok: ['TikTok', he ? 'שם משתמש או קישור' : 'Username or link'], linkedin: ['LinkedIn', he ? 'קישור לפרופיל' : 'Profile link'], website: [he ? 'האתר שלכם' : 'Your website', 'yoursite.co.il'], gbp: [he ? 'פרופיל עסק בגוגל' : 'Google Business Profile', he ? 'הקישור לפרופיל בגוגל מפות' : 'Your Google Maps profile link'] };
  sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 4px">${esc(he ? 'הרשתות שלכם' : 'Your social links')}</h2><p class="help" style="margin:0 2px 14px">${esc(he ? 'מופיעים כאייקונים בעמוד שלכם ב-Dira Deals. השאירו ריק מה שלא רלוונטי.' : 'They show as icons on your Dira Deals page. Leave out any you don\'t use.')}</p>
  <div style="display:flex;flex-direction:column;gap:12px">${SOC.map(k => `<label class="fld"><span class="lbl">${esc(L[k][0])}</span><input class="inp" id="soc-${k}" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(L[k][1])}" value="${esc(m[k] || '')}"></label>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button class="btn pri big full" data-a="soc-save">${esc(t().save || (he ? 'שמירה' : 'Save'))}</button><button class="btn ghost big full" data-a="close-sheet">${esc(t().cancel || 'Cancel')}</button></div>`);
}

/* ---------- Google and AI presence (page strength, about-you fields, link back) ---------- */
const SPEC = { en: ['First homes', 'Families upsizing', 'Olim', 'Investors', 'New projects', 'Rentals', 'Luxury homes', 'Land and plots'], he: ['דירה ראשונה', 'משפחות שמשדרגות', 'עולים', 'משקיעים', 'פרויקטים חדשים', 'השכרות', 'נכסי יוקרה', 'קרקעות ומגרשים'] };
const QA = { en: ['Which areas do you know best?', 'Who do you usually help?', 'Why work with you?'], he: ['אילו אזורים אתם מכירים הכי טוב?', 'למי אתם בדרך כלל עוזרים?', 'למה לעבוד איתכם?'] };
function strengthItems(m) {
  const he = S.lang === 'he', hasIntro = (S.videos || []).some(v => v.kind === 'about'), live = (S.listings || []).filter(x => !x.is_draft && x.publish !== false && x.status === 'active').length;
  return [
    [!!m.headshot_url, he ? 'תמונה' : 'Photo', he ? 'פנים מוכרות בונות אמון, אצל קונים ובגוגל.' : 'A face builds trust with buyers and in search results.', 'edit-photo'],
    [!!(m.bio_en || m.bio_he), he ? 'ביו' : 'Bio', he ? 'טקסט שעוזרי AI יכולים לצטט כשהם מתארים אתכם.' : 'Text AI assistants can quote when they describe you.', 'edit-bio'],
    [!!(m.languages || []).length, he ? 'שפות' : 'Languages', he ? 'כך מוצאים אתכם כשמחפשים "סוכן דובר אנגלית".' : 'How people find you when they search "English-speaking agent".', 'edit-langs'],
    [!!(m.website || '').trim(), he ? 'אתר' : 'Website', he ? 'אומר לגוגל ול-AI שהעמוד והאתר הם של אותו אדם.' : 'Tells Google and AI that this page and your website are the same person.', 'edit-soc'],
    [['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin'].some(k => (m[k] || '').trim()), he ? 'רשתות חברתיות' : 'Social links', he ? 'עוד מקומות שמאשרים שזה אתם.' : 'More places that confirm it\'s you.', 'edit-soc'],
    [!!(m.gbp || '').trim(), he ? 'פרופיל עסק בגוגל' : 'Google Business Profile', he ? 'חשוב במיוחד לחיפוש מקומי ולתשובות ה-AI של גוגל.' : 'Especially important for local search and Google\'s AI answers.', 'edit-soc'],
    [!!(m.specialties || []).length && (m.qa || []).filter(Boolean).length >= 2, he ? 'קצת עליכם' : 'About you', he ? 'התמחויות ושלוש תשובות קצרות, בפורמט ש-AI אוהב לצטט.' : 'Specialties and three short answers, in a format AI likes to quote.', 'edit-about'],
    [hasIntro, he ? 'סרטון היכרות' : 'Intro video', he ? 'קונים פוגשים אתכם לפני שהם מתקשרים.' : 'Buyers meet you before they call.', 'p-intro'],
    [live >= 3, he ? '3 נכסים לפחות באתר' : 'At least 3 listings live', he ? 'כל נכס הוא עוד עמוד עם השם שלכם.' : 'Every listing is one more page with your name.', 'go-listings'],
  ];
}
function strengthPct(m) { const it = strengthItems(m); return Math.round(it.filter(x => x[0]).length / it.length * 100); }
function strengthCard(m) {
  const he = S.lang === 'he', it = strengthItems(m), done = it.filter(x => x[0]).length, pct = Math.round(done / it.length * 100);
  const lv = pct < 40 ? (he ? 'בסיסי' : 'Basic') : pct < 70 ? (he ? 'טוב' : 'Good') : pct < 100 ? (he ? 'חזק' : 'Strong') : (he ? 'מלא' : 'Complete');
  const live = (S.listings || []).filter(x => !x.is_draft && x.publish !== false && x.status === 'active').length, vids = (S.videos || []).length, pages = 1 + live + vids;
  const C = 2 * Math.PI * 24, todo = it.filter(x => !x[0]);
  const row = x => `<button class="psi" data-a="${x[3]}"><span class="psc"></span><span class="pst"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span><span class="psg">${he ? '‹' : '›'}</span></button>`;
  // Compact strip; tap to see what to add. Stays open across re-renders while editing.
  return `<details class="card pscard" ${S.psOpen ? 'open' : ''} data-ps><summary class="pshd"><svg class="psring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24" fill="none" stroke="#EEF0F4" stroke-width="6"/><circle cx="28" cy="28" r="24" fill="none" stroke="url(#psg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 28 28)"/><defs><linearGradient id="psg" x1="0" x2="1"><stop offset="0" stop-color="#1A66FF"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><text x="28" y="32.5" text-anchor="middle" font-size="13" font-weight="700" fill="#1C1917">${pct}%</text></svg>
  <span style="flex:1;min-width:0"><h2>${esc(he ? 'עוצמת העמוד' : 'Page strength')}: ${esc(lv)}</h2><p>${todo.length ? esc((he ? 'הבא: ' : 'Next: ') + todo[0][1]) : (pages === 1 ? (he ? 'עמוד אחד ב-Dira Deals עם השם שלכם' : '1 page on Dira Deals with your name') : esc(he ? `${pages} עמודים ב-Dira Deals עם השם שלכם` : `${pages} pages on Dira Deals with your name`))}</p></span>${todo.length ? `<span class="psmore">${esc(he ? `${todo.length} להוספה` : `${todo.length} to add`)}<i aria-hidden="true">${I('<path d="M6 9l6 6 6-6"/>', 16)}</i></span>` : ''}</summary>
  ${todo.length ? `<div class="psl">${todo.map(row).join('')}</div>` : `<p class="psall">${esc(he ? 'העמוד שלכם מלא.' : 'Your page is complete.')}</p>`}
  <p class="psfine">${todo.length ? `${pages === 1 ? (he ? 'עמוד אחד ב-Dira Deals עם השם שלכם. ' : '1 page on Dira Deals with your name. ') : esc(he ? `${pages} עמודים ב-Dira Deals עם השם שלכם. ` : `${pages} pages on Dira Deals with your name. `)}` : ''}${esc(he ? 'עמוד מלא יותר עוזר לגוגל ולעוזרי AI להבין מי אתם. אנחנו לא שולטים בהם.' : "A fuller page helps Google and AI assistants understand who you are. We don't control them.")}</p></details>`;
}
function aboutCard(m) {
  const he = S.lang === 'he', sp = m.specialties || [], qn = (m.qa || []).filter(Boolean).length;
  return `<button class="card mi" data-a="ab-open" style="padding:14px"><span style="width:40px;height:40px;border-radius:10px;background:#F1EBFF;color:#6D28D9;display:flex;align-items:center;justify-content:center;flex:none">${I('<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>')}</span><span style="flex:1;min-width:0"><span style="display:block;font-size:15px;font-weight:600">${esc(he ? 'קצת עליכם' : 'About you')}</span><span style="display:block;font-size:14px;color:var(--t2);margin-top:2px">${esc(sp.length || qn ? (he ? `${sp.length} התמחויות · ${qn} מתוך 3 תשובות` : `${sp.length} specialties · ${qn} of 3 answers`) : (he ? 'התמחויות ושלוש שאלות קצרות. מופיע בעמוד שלכם.' : 'Specialties and three short questions. Shows on your page.'))}</span></span><span style="color:var(--t3);display:flex">${he ? '‹' : '›'}</span></button>`;
}
function linkBackCard() {
  const he = S.lang === 'he';
  return `<button class="card mi" data-a="lb-open" style="padding:14px"><span style="width:40px;height:40px;border-radius:10px;background:#EEF3FF;color:#1A66FF;display:flex;align-items:center;justify-content:center;flex:none">${IC.link}</span><span style="flex:1;min-width:0"><span style="display:block;font-size:15px;font-weight:600">${esc(he ? 'קישור חזרה לעמוד שלכם' : 'Link back to your page')}</span><span style="display:block;font-size:14px;color:var(--t2);margin-top:2px">${esc(he ? 'כפתור לאתר שלכם וקישור לביו באינסטגרם. קישורים לשני הכיוונים מחזקים את שניהם.' : 'A button for your website and a link for your Instagram bio. Links both ways make both pages stronger.')}</span></span><span style="color:var(--t3);display:flex">${he ? '‹' : '›'}</span></button>`;
}
function aboutSheet() {
  const he = S.lang === 'he', m = S.me || {}, L = he ? 'he' : 'en', sp = m.specialties || [], qa = m.qa || [];
  sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 4px">${esc(he ? 'קצת עליכם' : 'About you')}</h2><p class="help" style="margin:0 2px 16px">${esc(he ? 'מופיע בעמוד שלכם ב-Dira Deals, בפורמט שגוגל ועוזרי AI יודעים לקרוא ולצטט.' : 'Shows on your Dira Deals page, in a format Google and AI assistants can read and quote.')}</p>
  <span class="lbl">${esc(he ? 'התמחויות' : 'Specialties')}</span><div class="chips abspec" style="margin:8px 0 18px">${SPEC[L].map((c, i) => `<button class="chip" aria-pressed="${sp.includes(SPEC.en[i])}" data-a="ab-sp" data-v="${esc(SPEC.en[i])}">${esc(c)}</button>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:14px">${QA[L].map((q, i) => `<label class="fld"><span class="lbl">${esc(q)}</span><textarea class="inp" id="ab-q${i}" rows="2" maxlength="280" placeholder="${esc(he ? 'משפט או שניים, במילים שלכם' : 'A sentence or two, in your own words')}">${esc(qa[i] || '')}</textarea></label>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px"><button class="btn pri big full" data-a="ab-save">${esc(he ? 'שמירה' : 'Save')}</button><button class="btn ghost big full" data-a="close-sheet">${esc(t().cancel || 'Cancel')}</button></div>`);
}
function linkSheet() {
  const he = S.lang === 'he', m = S.me || {}, url = `https://diradeals.com/${m.slug || 'your-name'}`;
  sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 4px">${esc(he ? 'קישור חזרה לעמוד שלכם' : 'Link back to your page')}</h2><p class="help" style="margin:0 2px 16px">${esc(he ? 'כשגם האתר והאינסטגרם שלכם מקשרים ל-Dira Deals, לגוגל ול-AI ברור יותר שכל אלה אתם.' : 'When your website and Instagram also link to Dira Deals, it is clearer to Google and AI that they are all you.')}</p>
  <span class="lbl">${esc(he ? 'כפתור לאתר שלכם' : 'A button for your website')}</span>
  <div class="lbprev"><a class="lbbadge"><span class="lbd">D</span><span>${he ? 'מצאו אותי ב-<b>Dira Deals</b>' : 'Find me on <b>Dira Deals</b>'}</span></a></div>
  <button class="btn ghost full" data-a="lb-copy" data-v="code">${IC.copy}${esc(he ? 'העתקת קוד לאתר' : 'Copy code for your website')}</button><p class="help" style="margin:8px 2px 18px">${esc(he ? 'שלחו לבונה האתר שלכם, או הדביקו בתחתית האתר.' : 'Send it to your web designer, or paste it in your website footer.')}</p>
  <span class="lbl">${esc(he ? 'לביו באינסטגרם' : 'For your Instagram bio')}</span>
  <button data-a="lb-copy" data-v="url" style="display:flex;align-items:center;gap:8px;background:#F7F5F2;border:1px solid #E7E3DD;border-radius:10px;padding:12px;cursor:pointer;margin-top:8px;width:100%"><b dir="ltr" style="flex:1;font-size:16px;font-weight:600;color:var(--ink);text-align:start">${esc(url.replace('https://', ''))}</b><span style="color:var(--t3);display:flex">${IC.copy}</span></button>
  <button class="btn ghost big full" data-a="close-sheet" style="margin-top:18px">${esc(he ? 'סגירה' : 'Close')}</button>`);
}

function vProfile() {
  const w = t(), m = S.me || {}, he = S.lang === 'he', go = `<span class="pgo">${he ? '‹' : '›'}</span>`;
  // One row style for everything that opens a sheet: icon, title, one short status line.
  const prow = (act, icon, title, val, extra = '', warn = false) => `<button class="mi prow" data-a="${act}"${extra}><span class="pico">${icon}</span><b class="prt1">${esc(title)}</b>${val ? `<span class="pval${warn ? ' pwarn' : val === '\u2713' ? ' pok' : ''}">${esc(val)}</span>` : ''}${go}</button>`;
  const it = strengthItems(m), pct = strengthPct(m), lv = pct < 40 ? (he ? 'בסיסי' : 'Basic') : pct < 70 ? (he ? 'טוב' : 'Good') : pct < 100 ? (he ? 'חזק' : 'Strong') : (he ? 'מלא' : 'Complete');
  const nx = it.find(x => !x[0]);
  const NA = he ? 'לא נוסף' : 'Not added', DONE = '\u2713', st = (x) => x || DONE;
  const basicsLeft = [it[0], it[1], it[2]].filter(x => !x[0]).length, linksLeft = [it[3], it[4], it[5]].filter(x => !x[0]).length, aboutOk = it[6][0];
  const live = (S.listings || []).filter(x => !x.is_draft && x.publish !== false && x.status === 'active').length;
  const iv = (S.videos || []).find(v => v.kind === 'about'), nSoc = SOC.filter(k => (m[k] || '').trim()).length, sp = m.specialties || [], qn = (m.qa || []).filter(Boolean).length;
  const plk = m.post_link || 'dd', plTxt = plk === 'web' ? (he ? 'האתר שלי' : 'My website') : plk === 'none' ? (he ? 'בלי' : 'None') : (he ? 'עמוד Dira Deals' : 'Dira Deals page');
  // Profile, simplified (Yossi 28 Dec): the header opens Edit profile, a small share icon sits by the page link,
  // one Page strength row lists only what's missing (tap = Edit profile, where everything lives), then Settings.
  const todo = it.filter(x => !x[0]), C = 2 * Math.PI * 24;
  const ring = `<svg class="psring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24" fill="none" stroke="#EEF0F4" stroke-width="6"/><circle cx="28" cy="28" r="24" fill="none" stroke="url(#psg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C * pct / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 28 28)"/><defs><linearGradient id="psg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A66FF"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><text x="28" y="33" text-anchor="middle" font-size="14" font-weight="700" fill="#1C1917">${pct}%</text></svg>`;
  return header() + `<main><div class="ptitle"><h1>${esc(w.prof_h)}</h1></div>
  <section class="card pmecard"><div class="pid3"><button class="pid3a" data-a="edit-details" aria-label="${esc(he ? 'עריכת פרופיל' : 'Edit profile')}"><span class="ava" style="width:84px;height:84px">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" alt="">` : IC.user}</span>
</button>
  <span class="pid3-t"><button class="pnm2" data-a="edit-details">${esc(m.name || '')}</button><span class="pof2">${esc(m.office || '')}</span>
  <span class="plrow"><button class="plink2" data-a="view-page" dir="ltr">diradeals.com/${esc(m.slug || '')}</button><button class="plsh" data-a="share-page" aria-label="${esc(he ? 'שיתוף העמוד' : 'Share page')}">${IC.share}</button></span></span></div>
  ${isPro(m) ? '' : `<button class="pplan" data-a="plan-sheet"><span>${esc(he ? 'מסלול חינם' : 'Free plan')}</span><span class="pplan-a">${esc(he ? 'מה כולל Pro' : 'See what Pro includes')}</span></button>`}</section>
  <section class="pgrp"><span class="sec-h">${esc(he ? 'העמוד שלכם' : 'Your page')}</span>
  ${todo.length ? `<div class="card plist pgcard"><details class="pstrc" ${S.psOpen ? 'open' : ''} data-ps><summary class="pstr">${ring}<span class="pstr-t"><b>${esc(he ? 'עוצמת העמוד' : 'Page strength')}: ${esc(lv)}</b><small>${esc(he ? `${todo.length} דברים להוסיף` : `${todo.length} ${todo.length === 1 ? 'thing' : 'things'} to add`)}</small></span><span class="es-chev">${I('<path d="M6 9l6 6 6-6"/>', 18)}</span></summary>
  <div class="pstr-c">${todo.map(x => `<button class="btn ghost sm" data-a="${x[3]}">${IC.plus}${esc(x[1])}</button>`).join('')}</div></details>` : `<div class="card plist pgcard"><div class="pstrc pstr">${ring}<span class="pstr-t"><b>${esc(he ? 'עוצמת העמוד' : 'Page strength')}: ${esc(lv)}</b><small>${esc(he ? 'העמוד שלכם מלא.' : 'Your page is complete.')}</small></span></div>`}  <button class="mi prow" data-a="edit-details"><span class="pico">${IC.edit}</span><b class="prt1">${esc(he ? 'עריכת פרופיל' : 'Edit profile')}</b>${go}</button><a class="mi prow" href="#/articles"><span class="pico">${I('<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8 13h8M8 17h5"/>')}</span><b class="prt1">${esc(he ? 'מאמרים' : 'Articles')}${isPro(S.me) ? '' : '<span class="pro-t">PRO</span>'}</b>${(() => { const n = (S.arts || []).filter(x => x.status === 'published').length; return n ? `<span class="pval">${esc(he ? `${n} פורסמו` : `${n} published`)}</span>` : ''; })()}${go}</a></div></section>
  <section class="pgrp"><span class="sec-h">${esc(he ? 'לידים ופוסטים' : 'Leads and posts')}</span><div class="card plist">
  ${(() => { const b = bw(), ar = S.areas?.mode === 'all' || !S.areas?.hoods?.length ? b.areasAll : S.areas.hoods.map(hoodN).join(', '); return `<a class="mi prow" href="#/areas"><span class="pico">${I('<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')}</span><b class="prt1">${esc(b.areas)}</b><span class="pval">${esc(ar)}</span>${go}</a>`; })()}
  ${prow('pl-sheet', I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'), w.plH, plTxt)}
  </div></section>
  <section class="pgrp"><span class="sec-h">${esc(he ? 'אפליקציה' : 'App')}</span><div class="card plist">
  <div class="mi prow" style="cursor:default"><span class="pico">${I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>')}</span><b class="prt1">${esc(he ? 'שפה' : 'Language')}</b><div class="seg" style="grid-template-columns:1fr 1fr;width:150px"><button aria-pressed="${S.lang === 'en'}" data-a="lang" data-v="en">English</button><button aria-pressed="${he}" data-a="lang" data-v="he">עברית</button></div></div>
  <div class="mi prow" style="cursor:default"><span class="pico">${I('<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.6 6.6C4.4 8 2.8 10.1 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.6 4.8-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>')}</span><b class="prt1">${esc(w.hm_h)}</b><button class="sw" role="switch" aria-checked="${!!m.hidden}" aria-label="${esc(w.hm_h)}" data-a="${m.hidden ? 'hm-off' : 'hm-ask'}"><i></i></button></div>
  </div></section>
  ${S.admin ? `<div class="card plist"><a class="mi prow" href="#/admin"><span class="pico">${I('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>')}</span><b class="prt1">${esc(w.adminRow)}<span class="padm">${esc(he ? 'רק אתם רואים את זה' : 'Only you see this')}</span></b>${adminCount() ? `<span class="acount">${adminCount()}</span>` : ''}${go}</a></div>` : ''}
  <button class="psignout" data-a="signout">${esc(w.signout)}</button>
  <p class="small center" style="margin:0;color:var(--t3)"><a href="privacy.html" target="_blank" rel="noopener" style="color:inherit">${esc(he ? 'מדיניות פרטיות' : 'Privacy policy')}</a> · <a href="terms.html" target="_blank" rel="noopener" style="color:inherit">${esc(he ? 'תנאי שימוש' : 'Terms of use')}</a></p></main>` + nav(-1);
}

/* ---------- admin (Yossi): flags, reported listings, all agents ---------- */
const waLink = n => { const d = String(n || '').replace(/\D/g, '').replace(/^0/, '972'); return d ? 'https://wa.me/' + d : ''; };
function contactRow(a) {
  const w = t(), wa = waLink(a.whatsapp || a.phone);
  return `<div class="crow">${wa ? `<a class="btn ghost sm" href="${wa}" target="_blank" rel="noopener">${esc(w.cWa)}</a>` : ''}${a.phone ? `<a class="btn ghost sm" href="tel:${esc(a.phone)}">${esc(w.cCall)}</a>` : ''}${a.email ? `<a class="btn ghost sm" href="mailto:${esc(a.email)}">${esc(w.cMail)}</a>` : ''}</div>`;
}
const miniAva = a => `<span class="ava" style="width:40px;height:40px;cursor:default">${a?.headshot_url ? `<img src="${esc(a.headshot_url)}" alt="">` : IC.user}</span>`;
function vAdmin() {
  const w = t(), q = S.aq || { flags: [], reports: [] }, F = q.flags || [], R = q.reports || [];
  const flag = f => { const d = f.detail || {}, a = f.agent || {};
    const what = f.kind === 'dup_license' ? `${esc(w.fDup.replace('{l}', d.license || '').replace('{o}', f.other?.name || '?'))}` : `${esc(w.fName.replace('{l}', d.license || ''))} <bdi dir="rtl"><b>${esc(d.registry_name || '')}</b></bdi>`;
    return `<div class="card aitem"><div style="display:flex;gap:12px;align-items:center">${miniAva(a)}<div style="flex:1;min-width:0"><a href="#/admin-agent/${a.id}" style="font-weight:600;color:var(--ink);font-size:16px">${esc(a.name || '')}</a>${a.suspended ? ` <span class="pill bad">${esc(w.suspended)}</span>` : ''}<p style="margin:2px 0 0;font-size:14px;color:var(--t2)">${what}</p></div></div>
    <p class="ado">${esc(f.kind === 'dup_license' ? w.fDupDo : w.fNameDo)}</p>${contactRow(a)}
    <div class="grid2" style="gap:8px"><button class="btn ghost" data-a="ad-flag" data-id="${f.id}">${esc(f.kind === 'name_check' ? w.fFine : w.dismiss)}</button><button class="btn danger" data-a="ad-susp" data-id="${a.id}">${esc(w.suspend)}</button></div></div>`; };
  const rep_ = r => { const a = r.agent || {}, reasons = Object.entries(r.reasons || {}).map(([k, n]) => `${esc(w.rReasons[k] || k)}${n > 1 ? ` ×${n}` : ''}`).join(' · ');
    return `<div class="card aitem"><div style="display:flex;gap:12px;align-items:center">${r.photo ? `<img src="${esc(r.photo)}" alt="" style="width:56px;height:56px;border-radius:10px;object-fit:cover;flex:none">` : ''}<div style="flex:1;min-width:0"><b style="font-size:16px">${esc([r.street, r.house_no].filter(Boolean).join(' '))}</b><p style="margin:2px 0 0;font-size:14px;color:var(--t2)">${esc(a.name || '')}</p></div><a class="btn ghost sm" href="${CFG.site}/${S.lang}/listing/${esc(r.slug || '')}" target="_blank" rel="noopener">${esc(w.openL)}</a></div>
    <p style="margin:0;font-size:15px;font-weight:600;color:var(--red, #B91C1C)">${reasons}</p>${(r.notes || []).map(n => `<p class="rnote">“${esc(n)}”</p>`).join('')}
    <p class="ado">${esc(w.rDo)}</p>${contactRow(a)}
    <div class="grid2" style="gap:8px"><button class="btn ghost" data-a="ad-rdis" data-id="${r.listing_id}">${esc(w.dismiss)}</button><button class="btn danger" data-a="ad-hide" data-id="${r.listing_id}" data-v="1">${esc(w.hideL)}</button></div></div>`; };
  const he = S.lang === 'he', AR = S.ar;
  const U = AR ? (AR.unanswered || []).map(r => ({ n: r.id, deal: r.deal, ago: agoT(r.confirmed_at), l1: [r.rooms_min || r.rooms_max ? bw().rooms(r.rooms_min ?? r.rooms_max, r.rooms_max) : '', (he ? r.hood_names_he : r.hood_names)?.length ? (he ? 'ב' : 'in ') + (he ? r.hood_names_he : r.hood_names).join(he ? ' או ' : ' or ') : (he ? 'בכל בית שמש' : 'anywhere in Beit Shemesh')].filter(Boolean).join(' '), l2: r.budget_max ? (he ? 'עד ' : 'Up to ') + fmtIls(r.budget_max) + (r.deal === 'rent' ? (he ? ' לחודש' : ' a month') : '') : '', st1: he ? `0 מתוך ${r.agents} סוכנים ענו` : `0 of ${r.agents} agents replied`, st2: r.fallback_at ? (he ? 'הקונה קיבל מייל עם נכסים מהאתר' : 'Buyer got an email with homes from the site') : r.reminded_at ? (he ? 'תזכורת נשלחה ' : 'Reminder sent ') + ago(r.reminded_at) : '' })) : (FAKE ? (he ? [{ n: 217, deal: 'sale', ago: 'לפני יומיים', l1: '3–4 חדרים בנווה שמיר', l2: 'עד ₪2,200,000', st1: '0 מתוך 6 סוכנים ענו', st2: 'תזכורת נשלחה אתמול' }, { n: 212, deal: 'rent', ago: 'לפני 3 ימים', l1: '4 חדרים בכל בית שמש', l2: 'עד ₪7,000 לחודש', st1: '0 מתוך 6 סוכנים ענו', st2: 'הקונה קיבל מייל עם נכסים מהאתר' }] : [{ n: 217, deal: 'sale', ago: '2 days ago', l1: '3–4 rooms in Neve Shamir', l2: 'Up to ₪2,200,000', st1: '0 of 6 agents replied', st2: 'Reminder sent yesterday' }, { n: 212, deal: 'rent', ago: '3 days ago', l1: '4 rooms anywhere in Beit Shemesh', l2: 'Up to ₪7,000 a month', st1: '0 of 6 agents replied', st2: 'Buyer got an email with homes from the site' }]) : []);
  const ag = S.aAgents;
  const MK = { confirm: he ? 'מייל אישור' : 'Confirm email', digest: he ? 'מייל נכסים חדשים' : 'New homes email', fallback: he ? 'מייל נכסים מהאתר' : 'Homes from the site email', shared_buyer: he ? 'פרטי הסוכן' : 'Agent details email', shared_agent: he ? 'פרטי הקונה לסוכן' : 'Buyer details to agent', agent_new: he ? 'בקשה חדשה לסוכן' : 'New request to agent', agent_remind: he ? 'תזכורת לסוכן' : 'Reminder to agent' };
  const VQ = S.queue || [], MF = AR ? (AR.mail_fails || []).map(m => ({ id: m.id, to: m.to, what: `${MK[m.kind] || m.kind} · ${bw().buyer(m.request_id)}`, ago: agoT(m.created_at) })) : (FAKE ? [{ id: 'm1', to: 'dana.k@gmial.com', what: (he ? 'מייל אישור' : 'Confirm email') + ' · ' + bw().buyer(219), ago: he ? 'לפני 3 שעות' : '3 hours ago' }] : []);
  const WK = AR?.week || (FAKE ? { agents: 2, listings: 9, requests: 4, sent: 7, shared: 2 } : null);
  const O = q.owners || [];
  const nAtt = F.length + R.length + U.length + VQ.length + MF.length + O.length, tab = S.adTab || 'home';
  // Homeowners waiting for approval (31 Dec): approving the owner puts their listing on diradeals.com and emails them.
  const PT = { flat: he ? 'דירה' : 'Apartment', garden: he ? 'דירת גן' : 'Garden apartment', penthouse: he ? 'פנטהאוז' : 'Penthouse', duplex: he ? 'דופלקס' : 'Duplex', house: he ? 'בית פרטי' : 'House', cottage: he ? 'קוטג׳' : 'Cottage', semi: he ? 'דו משפחתי' : 'Semi-detached' };
  const own_ = o => `<div class="card aitem"><div style="display:flex;gap:12px;align-items:center"><span class="ava" style="width:40px;height:40px;cursor:default">${IC.user}</span><div style="flex:1;min-width:0"><b style="font-size:16px">${esc(o.name || '')}</b><p style="margin:2px 0 0;font-size:14px;color:var(--t2)">${esc(he ? 'בעל/ת נכס · ' : 'Homeowner · ')}<span dir="ltr">${esc(o.email || '')}</span></p></div></div>
    ${(o.listings || []).map(l => `<div class="ownl">${(Array.isArray(l.photos) && l.photos.length ? l.photos : [l.photo]).filter(Boolean).slice(0, 5).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt=""></a>`).join('')}</div>
      <p style="margin:0;font-size:16px;font-weight:600">${esc(l.price ? '₪' + Number(l.price).toLocaleString('en-US') : '')} · ${esc([PT[l.property_type] || '', l.deal === 'rent' ? (he ? 'להשכרה' : 'for rent') : (he ? 'למכירה' : 'for sale')].join(' '))}</p>
      <p style="margin:0;font-size:14px;color:var(--t2)">${esc([l.rooms ? `${+l.rooms} ${he ? 'חדרים' : 'rooms'}` : '', l.size_sqm ? `${l.size_sqm} m²` : '', [l.street, l.house_no].filter(Boolean).join(' '), l.neighborhood].filter(Boolean).join(' · '))}</p>
      ${l.description ? `<p class="rnote">“${esc(l.description)}”</p>` : ''}`).join('')}
    <p class="ado">${esc(he ? 'בדקו שהמודעה אמיתית ושזה בעל הנכס ולא סוכן. אם יש ספק, התקשרו.' : "Check the listing is real and that this is the owner, not an agent. If in doubt, call.")}</p>${contactRow(o)}
    <div class="grid2" style="gap:8px"><button class="btn ghost" data-a="ad-own-no" data-id="${o.id}">${esc(he ? 'דחייה' : 'Reject')}</button><button class="btn pri" data-a="ad-own-ok" data-id="${o.id}">${esc(he ? 'אישור ופרסום' : 'Approve and publish')}</button></div></div>`;
  // This week: big numbers over their labels, like a dashboard.
  const wk = WK ? `<section class="adwk"><span class="adwkh">${esc(he ? 'השבוע' : 'This week')}</span><div class="adst">${[[WK.agents, he ? 'סוכנים חדשים' : 'New agents'], [WK.listings, he ? 'נכסים חדשים' : 'New listings'], [WK.requests, he ? 'בקשות קונים' : 'Buyer requests'], [WK.sent, he ? 'נכסים שסוכנים שלחו' : 'Homes agents sent']].map(([n, l]) => `<div><b>${n}</b><span>${esc(l)}</span></div>`).join('')}</div></section>` : '';
  const AF = S.adAf || 'all', AS = S.adSort || 'new', agL = ag ? (AF === 'none' ? ag.filter(a => !a.listings) : [...ag]).sort((x, y) => AS === 'az' ? (x.name || '').localeCompare(y.name || '', S.lang) : String(y.created_at || '').localeCompare(String(x.created_at || ''))) : null;
  // Invites (mock): personal invite links for agents, founding spots, who introduced them.
  const INV = S.invites || (FAKE ? [
    { code: 'rivka-cohen', name: he ? 'רבקה כהן' : 'Rivka Cohen', office: he ? 'לוין נדל״ן' : 'Levine Realty', by: '', st: 'accepted', when: he ? 'לפני יומיים' : '2 days ago' },
    { code: 'daniel-katz', name: he ? 'דניאל כץ' : 'Daniel Katz', office: he ? 'כץ נכסים' : 'Katz Properties', by: he ? 'משה, יועץ משכנתאות' : 'Moshe, mortgage broker', st: 'opened', when: he ? 'נפתח היום' : 'Opened today' },
    { code: 'miriam-gold', name: he ? 'מרים גולד' : 'Miriam Gold', office: he ? 'גולד הומס' : 'Gold Homes', by: he ? 'משה, יועץ משכנתאות' : 'Moshe, mortgage broker', st: 'sent', when: he ? 'נשלח אתמול' : 'Sent yesterday' },
    { code: 'david-peretz', name: he ? 'דוד פרץ' : 'David Peretz', office: he ? 'פרץ נדל״ן' : 'Peretz Real Estate', by: '', st: 'new', when: he ? 'עוד לא נשלח' : 'Not sent yet' },
  ] : []);
  const IST = { accepted: [he ? 'הצטרף' : 'Joined', 'ok'], opened: [he ? 'פתח את ההזמנה' : 'Opened', 'info'], sent: [he ? 'נשלח' : 'Sent', ''], new: [he ? 'לא נשלח' : 'Not sent', ''] };
  const taken = INV.filter(x => x.st === 'accepted').length + 2;
  const inv = `<section class="asec"><div class="invspots"><div><b>${esc(he ? `${taken} מתוך 10 מקומות מייסדים תפוסים` : `${taken} of 10 founding spots taken`)}</b><span>${esc(he ? 'ההזמנה מראה לסוכן כמה מקומות נשארו.' : 'The invite shows agents how many spots are left.')}</span></div><div class="invbar"><i style="width:${taken * 10}%"></i></div></div>
    <button class="btn pri full" data-a="inv-new">${IC.plus || ''}${esc(he ? 'הזמנה חדשה' : 'New invite')}</button>
    <div class="invlist">${INV.map(x => `<div class="card invrow"><div class="invmain"><b>${esc(x.name)}</b><span>${esc([x.office, x.by ? (he ? 'דרך ' : 'via ') + x.by : ''].filter(Boolean).join(' · '))}</span><span class="invwhen"><em class="invst ${IST[x.st][1]}">${esc(IST[x.st][0])}</em>${esc(x.when)}</span></div>
      <div class="invact">${x.st === 'accepted' ? `<a class="btn ghost sm" href="#/admin-agent/x">${esc(he ? 'לעמוד הסוכן' : 'Open agent')}</a>` : `<button class="btn ghost sm" data-a="inv-wa">${esc(he ? 'וואטסאפ' : 'WhatsApp')}</button><button class="btn ghost sm" data-a="inv-copy">${esc(he ? 'העתקת קישור' : 'Copy link')}</button>`}</div></div>`).join('')}</div></section>`;
  const chev = `<span class="adgo">${he ? '‹' : '›'}</span>`;
  const drill = (v, icon, label, sub) => `<button class="mi adrow" data-a="ad-tab" data-v="${v}"><span class="adri">${I(icon, 18)}</span><span class="adrt"><b>${esc(label)}</b>${sub ? `<small>${sub}</small>` : ''}</span>${chev}</button>`;
  const att = `${!nAtt ? `<div class="card" style="padding:18px;text-align:center;color:var(--t2)">${esc(w.adminNone)}</div>` : ''}
  ${U.length ? `<section class="asec"><h2 class="ush">${esc(he ? 'קונים שלא קיבלו תשובה' : 'Buyers with no answer')} <span>${U.length}</span></h2><span class="help">${esc(he ? 'אף סוכן לא ענה להם אחרי יומיים. שלחו לסוכנים תזכורת, או היכנסו בתור אחד מהם ושלחו נכסים בעצמכם.' : 'No agent has answered these buyers after 2 days. Send the agents a reminder, or work as one of them and send homes yourself.')}</span>${U.map(u => `<div class="card aitem ucard"><div class="uh"><div><b>${esc(bw().buyer(u.n))}</b><span class="ukind">${esc(u.deal === 'rent' ? bw().toRent : bw().toBuy)}</span></div><span class="uago">${esc(u.ago)}</span></div><div class="ulines"><span>${esc(u.l1)}</span><span>${esc(u.l2)}</span></div><div class="ust"><b>${esc(u.st1)}</b><span>${esc(u.st2)}</span></div><div class="grid2" style="gap:8px"><button class="btn ghost" data-a="ad-remind" data-id="${u.n}">${esc(he ? 'תזכורת לסוכנים' : 'Remind agents')}</button><button class="btn pri" data-a="ad-sendas" data-id="${u.n}">${esc(he ? 'שליחת נכסים' : 'Send homes')}</button></div></div>`).join('')}</section>` : ''}
  ${VQ.length ? `<section class="asec"><h2 class="ush">${esc(he ? 'סרטונים לאישור' : 'Videos to approve')} <span>${VQ.length}</span></h2><span class="help">${esc(he ? 'סוכנים שביקשו שהסרטון שלהם יופיע בדף הבית.' : 'Agents who asked for their video on the home page.')}</span>${VQ.map(v => `<div class="card aitem" style="flex-direction:row;align-items:center;gap:12px"><button class="vmini" data-a="v-watch" data-url="${esc(v.url)}" aria-label="${esc(w.v_watch)}">${vThumb(v)}</button><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px"><b style="font-size:16px;color:var(--ink)">${esc(v.agents?.name || '')}</b><span class="help" style="margin:0">${esc(v.title || '')}</span><span style="display:flex;gap:8px"><button class="btn pri sm" data-a="v-ok" data-id="${v.id}">${esc(w.v_ok)}</button><button class="btn ghost sm" data-a="v-no" data-id="${v.id}">${esc(w.v_no)}</button></span></div></div>`).join('')}</section>` : ''}
  ${O.length ? `<section class="asec"><h2 class="ush">${esc(he ? 'נכסים של בעלים לאישור' : 'Owner listings to approve')} <span>${O.length}</span></h2>${O.map(own_).join('')}</section>` : ''}
  ${F.length ? `<section class="asec"><h2 class="ush">${esc(w.flagsH)} <span>${F.length}</span></h2>${F.map(flag).join('')}</section>` : ''}
  ${R.length ? `<section class="asec"><h2 class="ush">${esc(w.reportsH)} <span>${R.length}</span></h2>${R.map(rep_).join('')}</section>` : ''}
  ${MF.length ? `<section class="asec"><h2 class="ush">${esc(he ? 'מיילים שלא הגיעו' : "Emails that didn't arrive")} <span>${MF.length}</span></h2><span class="help">${esc(he ? 'בדרך כלל כתובת עם טעות הקלדה. אין מה לעשות אם אין דרך אחרת ליצור קשר.' : "Usually a typo in the address. If there's no other way to reach them, just dismiss it.")}</span>${MF.map(m => `<div class="card aitem"><div class="uh" style="display:flex;justify-content:space-between;gap:10px"><b style="font-size:16px">${esc(m.what)}</b><span style="font-size:14px;color:var(--t2);white-space:nowrap">${esc(m.ago)}</span></div><p style="margin:0;font-size:15px;color:#B91C1C" dir="ltr">${esc(m.to)}</p><button class="btn ghost" style="align-self:flex-start" data-a="ad-mdis" data-id="${m.id}">${esc(w.dismiss)}</button></div>`).join('')}</section>` : ''}`;
  const agents = `<section class="asec"><input class="inp" type="search" data-a="ad-q" placeholder="${esc(he ? 'חיפוש סוכנים' : 'Search agents')}" value="${esc(S.aQ || '')}"><div class="adbar"><div class="chips">${[['all', he ? 'כולם' : 'All', ag ? ag.length : ''], ['none', he ? 'עוד לא העלו נכסים' : "Haven't listed yet", ag ? ag.filter(a => !a.listings).length : '']].map(([k, l, n]) => `<button class="chip" aria-pressed="${AF === k}" data-a="ad-af" data-v="${k}">${esc(l)} ${n}</button>`).join('')}</div><label class="adsort"><span>${esc(he ? 'מיון' : 'Sort')}</span><select data-a="ad-sort"><option value="new" ${AS === 'new' ? 'selected' : ''}>${esc(he ? 'החדשים קודם' : 'Newest first')}</option><option value="az" ${AS === 'az' ? 'selected' : ''}>${esc(he ? 'לפי שם' : 'A to Z')}</option></select></label></div>${AF === 'none' ? `<span class="help">${esc(he ? 'נרשמו אבל עוד לא העלו נכס. כדאי להתקשר ולעזור להם להתחיל.' : "Signed up but no listings yet. Worth a call to help them get started.")}</span>` : ''}
  <div class="card" style="overflow:hidden">${agL ? (agL.length ? agL.map(a => `<a class="mi" href="#/admin-agent/${a.id}" style="padding:12px 14px;gap:12px">${miniAva(a)}<span style="flex:1;min-width:0;display:flex;flex-direction:column"><b style="font-size:16px">${esc(a.name || '—')}${a.is_test ? ` <span class="smpl">${esc(S.lang === 'he' ? 'לדוגמה' : 'Sample')}</span>` : ''}</b><span style="font-size:14px;color:var(--t3)">${esc([a.office, w.adNL.replace('{n}', a.listings)].filter(Boolean).join(' · '))}</span></span>${a.suspended ? `<span class="pill bad">${esc(w.suspended)}</span>` : a.verified ? `<span class="pill ok">${esc(w.licensed)}</span>` : `<span class="pill">${esc(w.notLicensed)}</span>`}</a>`).join('') : `<div style="padding:14px;color:var(--t3)">${esc(he ? 'לא נמצאו סוכנים' : 'No agents found')}</div>`) : '<div style="padding:14px;color:var(--t3)">…</div>'}</div></section>`;
  // Launch switch: before launch diradeals.com shows only samples; launching shows only real agents.
  if (S.launched === undefined && !S._lq) { S._lq = 1; if (FAKE) S.launched = false; else sb.from('site_settings').select('value').eq('key', 'launched').maybeSingle().then(({ data }) => { S.launched = !!data && data.value === true; render(); }); }
  const L = S.launched;
  const launch = L === undefined ? '' : `<section class="card adlaunch"><span class="adlst ${L ? 'on' : ''}"><i></i>${esc(L ? (he ? 'באוויר' : 'Live') : (he ? 'לפני ההשקה' : 'Before launch'))}</span>
    <p>${esc(L ? (he ? 'ב-diradeals.com מופיעים רק סוכנים אמיתיים. הנכסים לדוגמה, כולל שלכם, מופיעים רק באתר הדמו.' : 'diradeals.com shows only real agents. Sample listings, yours included, show only on the demo site.') : (he ? 'ב-diradeals.com מופיעים רק נכסים לדוגמה. העמודים של סוכנים אמיתיים עובדים בקישור ישיר, כתצוגה מקדימה.' : "diradeals.com shows only sample listings. Real agents' pages work by direct link, as a preview."))}</p>
    <button class="btn ${L ? 'ghost' : 'pri'} full" data-a="ad-launch">${esc(L ? (he ? 'חזרה למצב לפני ההשקה' : 'Back to before launch') : (he ? 'השקת Dira Deals' : 'Launch Dira Deals'))}</button></section>`;
  const proSw = S.actAs ? '' : `<section class="card adset adpro"><div><h3>${esc(he ? 'חשבון פרו שלכם' : 'Your Pro plan')}</h3><p>${esc(he ? 'כבו כדי לבדוק את הסטודיו והעמוד שלכם כמו סוכן בחינם. הדליקו כדי לחזור לפרו.' : 'Switch off to test Studio and your page as a free agent. Switch on to go back to Pro.')}</p></div><button class="sw" role="switch" aria-checked="${isPro(S.me)}" aria-label="${esc(he ? 'חשבון פרו' : 'Pro plan')}" data-a="adm-pro"><i></i></button></section>`;
  const sett = `${launch}${proSw}<section class="card adset"><h3>${esc(he ? 'הסוכן/ת של השבוע' : 'Agent of the week')}</h3><p>${esc(he ? 'מתחלף אוטומטית בכל יום ראשון. כדי לבחור מישהו, פתחו את העמוד שלו בלשונית סוכנים.' : 'Changes automatically every Sunday. To pick someone, open their page under Agents.')}</p></section>`;
  const stChip = L === undefined ? '' : `<span class="adlst sm ${L ? 'on' : ''}"><i></i>${esc(L ? (he ? 'באוויר' : 'Live') : (he ? 'לפני ההשקה' : 'Before launch'))}</span>`;
  const TT = { agents: he ? 'סוכנים' : 'Agents', inv: he ? 'הזמנות' : 'Invites', set: he ? 'הגדרות' : 'Settings' };
  if (tab !== 'home') return backHeaderA(TT[tab] || w.adminH, 'ad-tab', 'home') + `<main>${tab === 'inv' ? inv : tab === 'set' ? sett : agents}</main>` + nav(-1);
  const rows = `<section class="card adrows">${drill('agents', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.6.8 2.6 2.6 3 5.2"/>', TT.agents, ag ? esc(he ? `${ag.length} סוכנים` : `${ag.length} agents`) : '')}${drill('inv', '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>', TT.inv, esc(he ? `${taken} מתוך 10 מקומות מייסדים תפוסים` : `${taken} of 10 founding spots taken`))}${drill('set', '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', TT.set, L === undefined ? '' : esc(L ? (he ? 'האתר באוויר' : 'Site is live') : (he ? 'לפני ההשקה' : 'Before launch')))}</section>`;
  return backHeader(w.adminH, '#/profile') + `<main>
  ${wk}${rows}<section class="adtodo"><h2 class="adsh">${esc(he ? 'לטיפול' : 'To do')}${nAtt ? `<span class="adn">${nAtt}</span>` : ''}</h2>${nAtt ? att : `<p class="adclear">${I('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 16)}${esc(he ? 'אין כרגע משהו לטפל בו.' : 'Nothing needs you right now.')}</p>`}</section></main>` + nav(-1);
}
const AW_SVG = '<svg width="18" height="19" viewBox="0 0 28 30" aria-hidden="true"><path d="M14 2.8 23.6 6.2v7.2c0 6.6-4.1 11.5-9.6 14.4C8.5 24.9 4.4 20 4.4 13.4V6.2z" fill="#E9A408"/><path d="M14 8.9l1.75 3.55 3.92.57-2.84 2.77.67 3.9L14 17.85l-3.5 1.84.67-3.9-2.84-2.77 3.92-.57z" fill="#fff"/></svg>';
const PRO_LEN = he => he ? [['1w', 'שבוע'], ['2w', 'שבועיים'], ['1m', 'חודש'], ['2m', 'חודשיים'], ['3m', '3 חודשים'], ['6m', '6 חודשים'], ['1y', 'שנה'], ['none', 'בלי תאריך סיום']]
  : [['1w', '1 week'], ['2w', '2 weeks'], ['1m', '1 month'], ['2m', '2 months'], ['3m', '3 months'], ['6m', '6 months'], ['1y', '1 year'], ['none', 'No end date']];
function proUntil(v) { const d = new Date(); if (v === '1w') d.setDate(d.getDate() + 7); else if (v === '2w') d.setDate(d.getDate() + 14); else if (v === '1y') d.setFullYear(d.getFullYear() + 1); else { const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + parseInt(v)); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); } return d; }
function vAdminAgent(id) {
  const w = t(), d = S.aAgent?.agent?.id === id ? S.aAgent : null;
  if (!d) { db.adminAgent(id).then(r => { S.aAgent = r; render(); }).catch(e => { console.error(e); toast(w.err); }); return backHeader(w.adminH, '#/admin') + `<main></main>` + nav(-1); }
  const a = d.agent, he = S.lang === 'he';
  // Agent of the week: Yossi can pick this agent for the current week; otherwise the site rotates automatically.
  if (S.aotw === undefined && !S._aw) { S._aw = 1; if (FAKE) S.aotw = null; else sb.from('site_settings').select('value').eq('key', 'aotw').maybeSingle().then(({ data }) => { S.aotw = data?.value || null; render(); }); }
  const wk = Math.floor((Date.now() + 2 * 3600000 - Date.UTC(2026, 0, 4)) / (7 * 86400000)), isAw = !!S.aotw && S.aotw.week === wk && S.aotw.agent_id === a.id;
  const aw = `<div class="aw-row">${isAw ? `<span class="aw-on">${esc(he ? 'הסוכן/ת של השבוע' : 'Agent of the week')}</span><button class="btn ghost" data-a="ad-aw" data-id="">${esc(he ? 'חזרה לבחירה אוטומטית' : 'Back to automatic')}</button>` : `<button class="btn ghost" data-a="ad-aw" data-id="${a.id}">${esc(he ? 'בחירה כסוכן/ת השבוע' : 'Make Agent of the week')}</button>`}</div><span class="help">${esc(isAw ? (he ? 'מופיע/ה כסוכן/ת השבוע ב-Dira Deals עד יום ראשון. אחר כך הסבב האוטומטי ממשיך.' : 'Shown as Agent of the week on Dira Deals until Sunday. Then the automatic rotation goes on.') : (he ? 'בלי בחירה, האתר מחליף סוכן/ת כל יום ראשון, כל סוכן עם תמונה ונכס פעיל בתורו.' : 'Without a pick, the site changes the agent every Sunday, giving each agent with a photo and an active listing a turn.'))}</span>`;
  return backHeader(a.name || w.adminH, '#/admin') + `<main>
  <section class="card aitem"><div style="display:flex;gap:12px;align-items:center">${miniAva(a)}<div style="flex:1;min-width:0"><b style="font-size:18px">${esc(a.name || '')}</b>${a.suspended ? ` <span class="pill bad">${esc(w.suspended)}</span>` : ''}<p style="margin:2px 0 0;font-size:14px;color:var(--t2)">${esc(a.office || '')}</p></div></div>
  <p style="margin:0;font-size:14px;color:var(--t2)">${a.verified ? `${esc(w.licensed)} · <span dir="ltr">${esc(a.license_no || '')}</span> · <bdi dir="rtl">${esc(a.license_name || '')}</bdi>` : esc(w.notLicensed)}</p>${contactRow(a)}
  <button class="btn pri" data-a="act-as" data-id="${a.id}">${IC.user}${esc(S.lang === 'he' ? 'עבודה בתור הסוכן' : 'Work as this agent')}</button><span class="help">${esc(S.lang === 'he' ? 'פותח את ה-Studio של הסוכן כדי להוסיף ולערוך נכסים בשבילו. כל מה שתעשו יופיע בחשבון שלו.' : 'Opens their Studio so you can add and edit listings for them. Everything you do shows up in their account.')}</span>
  ${aw}
  ${(() => { const pro = a.plan === 'member' && (!a.plan_until || new Date(a.plan_until).getTime() > Date.now()); const st = pro ? (a.plan_until ? (he ? `פרו עד ${fmtDay(a.plan_until)}` : `Pro until ${fmtDay(a.plan_until)}`) : (he ? 'פרו, בלי תאריך סיום' : 'Pro, no end date')) : (he ? 'בחינם' : 'Free');
    return `<section class="card aitem adplan"><div class="plan-h">${pro ? '<span class="pro-t">PRO</span>' : ''}<b>${esc(he ? 'תוכנית' : 'Plan')}: ${esc(st)}</b></div><div class="grid2" style="gap:8px">${pro ? `<button class="btn ghost" data-a="ad-pro" data-id="${a.id}">${esc(he ? 'שינוי משך' : 'Change length')}</button><button class="btn ghost bad-t" data-a="ad-pro-off" data-id="${a.id}">${esc(he ? 'הסרת פרו' : 'Remove Pro')}</button>` : `<button class="btn pri" data-a="ad-pro" data-id="${a.id}" style="grid-column:1/-1">${esc(he ? 'מתן פרו' : 'Give Pro')}</button>`}</div><span class="help">${esc(he ? 'פרו בחינם עם תאריך סיום מופיע לסוכן בראש Dira Studio. בסוף התאריך הוא חוזר לחינם.' : 'Free Pro with an end date shows at the top of their Dira Studio. On that date they go back to Free.')}</span></section>`; })()}
  ${a.suspended ? `<button class="btn ghost" data-a="ad-unsusp" data-id="${a.id}">${esc(w.unsuspend)}</button>` : `<button class="btn danger" data-a="ad-susp" data-id="${a.id}">${esc(w.suspend)}</button><span class="help">${esc(w.suspP)}</span>`}</section>
  <section class="asec"><span class="sec-h">${S.lang === 'he' ? 'נכסים' : 'Listings'} (${d.listings.length})</span><div class="card" style="overflow:hidden">${d.listings.map(l => `<div class="mi" style="padding:10px 14px;gap:12px;cursor:default">${l.photo ? `<img src="${esc(l.photo)}" alt="" style="width:48px;height:48px;border-radius:8px;object-fit:cover;flex:none">` : '<span style="width:48px;height:48px;border-radius:8px;background:var(--soft);flex:none"></span>'}<span style="flex:1;min-width:0;display:flex;flex-direction:column"><b style="font-size:15px">${esc([l.street, l.house_no].filter(Boolean).join(' ') || '—')}</b>${l.hidden ? `<span style="font-size:13px;color:#B91C1C">${esc(w.hiddenBy)}</span>` : ''}</span><button class="btn ${l.hidden ? 'ghost' : 'danger'} sm" data-a="ad-hide" data-id="${l.id}" data-v="${l.hidden ? '0' : '1'}">${esc(l.hidden ? w.showL : w.hideL)}</button></div>`).join('')}</div></section></main>` + nav(-1);
}
function confirmSusp(id) { const w = t(); sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 8px">${esc(w.suspend)}?</h2><p class="help" style="font-size:15px;margin:0 2px 16px">${esc(w.suspP)}</p><div style="display:flex;flex-direction:column;gap:10px"><button class="btn danger big full" data-a="ad-susp-yes" data-id="${id}">${esc(w.suspend)}</button><button class="btn ghost big full" data-a="close-sheet">${esc(w.cancel || 'Cancel')}</button></div>`); }
async function adminDo(what, target, val) {
  try { await db.adminSet(what, target, val); S.aq = await db.adminQueue(); if (S.aAgent) S.aAgent = await db.adminAgent(S.aAgent.agent.id); if (S.aAgents) S.aAgents = await db.adminAgents(S.aQ || ''); render(); toast(t().saved); }
  catch (e) { console.error(e); toast(t().err); }
}
function loadAgents() { db.adminAgents(S.aQ || '').then(r => { S.aAgents = r; if (location.hash.startsWith('#/admin') && !location.hash.startsWith('#/admin-agent')) { const i = $('[data-a="ad-q"]'), p = i?.selectionStart, f = document.activeElement === i; render(); if (f) { const j = $('[data-a="ad-q"]'); j.focus(); j.setSelectionRange(p, p); } } }).catch(e => console.error(e)); }

/* ---------- posts: make a post or story from a listing ---------- */
const POST_BG = ['#FFFFFF', '#EFE8DC', '#D9C7A7', '#C9A24B', '#57534E', '#000000', '#0A6CD6', '#1D3FAE', '#0F2A44', '#1F4E46', '#6B1E2E'];
const POST_TAG = ['#0A6CD6', '#F5C518', '#C9A24B', '#EA580C', '#B91C1C', '#DB2777', '#6D28D9', '#0F766E', '#16A34A', '#57534E', '#000000', '#FFFFFF', '#EFE8DC'];
const POST_FONTS = [
  { en: "'Figtree', sans-serif", he: "'Heebo', sans-serif" },
  { en: "'Varela Round', sans-serif", he: "'Varela Round', sans-serif" },
  { en: "'Rubik', sans-serif", he: "'Rubik', sans-serif" },
  { en: "'Jost', sans-serif", he: "'Heebo', sans-serif", headEn: "'Prata', serif", headHe: "'Frank Ruhl Libre', serif" }
];
let postFontsLoaded = false;
function loadPostFonts() {
  if (postFontsLoaded) return; postFontsLoaded = true;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.crossOrigin = 'anonymous';
  l.href = 'https://fonts.googleapis.com/css2?family=Varela+Round&family=Rubik:wght@500;700;800&family=Prata&family=Frank+Ruhl+Libre:wght@500;700&family=Jost:wght@400;500;600&family=Figtree:wght@400;600;800&family=Heebo:wght@400;600;800&display=swap';
  document.head.appendChild(l);
}
const lum = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const isLight = hex => lum(hex) > .45;
const PW = { en: { forSale: 'FOR SALE', forRent: 'FOR RENT', sold: 'SOLD', rented: 'RENTED', rooms: 'rooms', sqm: 'm²', floor: 'Floor', ground: 'Entrance level', month: '/ month', onRequest: 'Price on request', call: 'Call or WhatsApp' },
  he: { forSale: 'למכירה', forRent: 'להשכרה', sold: 'נמכר', rented: 'הושכר', rooms: 'חדרים', sqm: 'מ״ר', floor: 'קומה', ground: 'קומת כניסה', month: 'לחודש', onRequest: 'מחיר לפי בקשה', call: 'התקשרו או שלחו וואטסאפ' } };
const pnL = (p, lang) => p ? (lang === 'he' ? p.name_he : p.name_en) || p.name_en || '' : '';
function postFacts(x, lang, story) {
  const p = PW[lang], hood = S.hoods.find(h => h.id == x.neighborhood_id), city = S.cities.find(c => c.id == x.city_id);
  const f = [];
  if (x.rooms != null) f.push(`${x.rooms} ${p.rooms}`);
  if (x.size_sqm) f.push(`${x.size_sqm} ${p.sqm}`);
  if (x.floor != null && !NO_FLOOR.includes(x.property_type)) f.push(+x.floor === 0 ? p.ground : `${p.floor} ${x.floor}`);
  return f.join(' · ');
}
// Location line under the price (Yossi 17 Dec): street + neighborhood (or city), never the house number.
function postLink(m) {
  const k = m.post_link || 'dd';
  if (k === 'none') return '';
  if (k === 'web') return (m.website || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
  return m.slug ? 'diradeals.com/' + m.slug : '';
}
function postWhere(x, lang) {
  const hood = S.hoods.find(h => h.id == x.neighborhood_id), city = S.cities.find(c => c.id == x.city_id);
  const area = pnL(hood, lang) || inLang(x.neighborhood_text, lang) || pnL(city, lang) || inLang(x.city_text, lang);
  return [inLang(x.street, lang), area].filter(Boolean).join(', ');
}
function postPrice(x, lang) { const p = PW[lang]; if (x.price_hidden || x.price == null) return p.onRequest; const n = '₪' + Number(x.price).toLocaleString('en-US'); return x.deal === 'rent' ? n + ' ' + p.month : n; }
function postTagText(x, lang) { const p = PW[lang]; return x.status === 'sold' ? p.sold : x.status === 'rented' ? p.rented : x.deal === 'rent' ? p.forRent : p.forSale; }
const HEB = /[\u0590-\u05FF]/;
const inLang = (txt, lang) => !txt ? '' : (lang === 'he' ? HEB.test(txt) : !HEB.test(txt)) ? txt : '';
function postHeadline(x, P) { return inLang((P.lang === 'he' ? x.title_he : x.title_en) || (x.lang === P.lang ? x.headline : '') || '', P.lang); }
function postCaption(x, lang) {
  const p = PW[lang], m = S.me || {}, first = (m.name || '').split(' ')[0];
  const hood = S.hoods.find(h => h.id == x.neighborhood_id), city = S.cities.find(c => c.id == x.city_id);
  const head = inLang((lang === 'he' ? x.title_he : x.title_en) || (x.lang === lang ? x.headline : ''), lang);
  const facts = [x.rooms != null ? `${x.rooms} ${p.rooms}` : '', x.size_sqm ? `${x.size_sqm} ${p.sqm}` : '', x.floor != null && !NO_FLOOR.includes(x.property_type) ? (+x.floor === 0 ? p.ground : `${p.floor} ${x.floor}`) : ''].filter(Boolean).join(', ');
  const where = [pnL(hood, lang), pnL(city, lang)].filter(Boolean).join(', ');
  const sold = x.status !== 'active';
  const parts = [head ? head + (head.match(/[.!?]$/) ? '' : '.') : '', facts ? facts + '.' : '', where ? where + '.' : '', sold ? '' : postPrice(x, lang) + '.',
    lang === 'he' ? `${p.call} ל${first || m.name || ''}, ${m.phone || ''}.` : `${p.call} ${first || m.name || ''}, ${m.phone || ''}.`, m.slug ? `diradeals.com/${m.slug}` : ''];
  return parts.filter(Boolean).join(' ');
}
function cropCss(c) { c = c || {}; const x = c.x ?? 50, y = c.y ?? 50, z = c.z || 1; return `object-position:${x.toFixed(1)}% ${y.toFixed(1)}%;transform:scale(${z.toFixed(3)});transform-origin:${x.toFixed(1)}% ${y.toFixed(1)}%`; }
function postGrid(urls, gap, bg, rad, crops = {}) {
  const n = Math.max(1, Math.min(4, urls.length));
  const tpl = { 1: ['1fr', '1fr'], 2: ['1fr 1fr', '1fr'], 3: ['2fr 1fr', '1fr 1fr'], 4: ['1fr 1fr', '1fr 1fr'] }[n];
  const cells = (urls.length ? urls : [null]).slice(0, 4).map((u, i) => `<div ${u ? `data-pi="${i}"` : ''} style="position:relative;overflow:hidden;${n === 3 && i === 0 ? 'grid-row:1 / 3;' : ''}background:#D6D3D1">${u ? `<img src="${esc(u)}" crossorigin="anonymous" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;${cropCss(crops[u])}">` : ''}</div>`).join('');
  return `<div style="position:absolute;inset:0;display:grid;grid-template-columns:${tpl[0]};grid-template-rows:${tpl[1]};gap:${gap}px;background:${bg};border-radius:${rad}px;overflow:hidden">${cells}</div>`;
}
// The card is laid out at 360 px wide; it is saved at 3x (1080 x 1350 post, 1080 x 1920 story).
const STICKERS = ['exclusive', 'exclusive-black', 'exclusive-white', 'price-drop', 'price-drop-white', 'sold-box', 'stamp-sold', 'stamp-new', 'great-investment', 'dream-home', 'dream-home-silver',
  'band-sold', 'band-exclusive', 'band-listed', 'band-rented', 'btn-hotdeal', 'btn-mustsee', 'emb-newbuild', 'emb-sold', 'emb-listed',
  'plate-sold-usa', 'plate-new-usa', 'plate-exclusive-usa', 'plate-sold-blue', 'plate-new-blue', 'plate-exclusive-blue', 'plate-sold-gold', 'plate-new-gold', 'plate-exclusive-gold', 'plate-sold-il', 'plate-new-il', 'plate-exclusive-il'];
const STICKER_EN_ONLY = ['btn-mustsee']; // shown in the card's language; these have no Hebrew version
const stickersFor = lang => STICKERS.filter(k => lang === 'en' || !STICKER_EN_ONLY.includes(k));
const ST_DEF = { post: { x: .5, y: .34, s: .33 }, story: { x: .5, y: .32, s: .33 } };
// Round badges fill their whole square, so they start smaller to look the same size as the wide stickers (Yossi 19 Dec 22:16).
// How much of its square each sticker's artwork fills, so the sticker list shows them all with the same padding (Yossi 19 Dec 22:33).
const ST_FILL = { 'band-exclusive': 1, 'band-listed': 1, 'band-rented': 1, 'band-sold': 1, 'btn-hotdeal': .955, 'btn-mustsee': .955, 'dream-home': .955, 'dream-home-silver': .955, 'emb-listed': .995, 'emb-newbuild': .995, 'emb-sold': .995, 'exclusive-black': .887, 'exclusive': .887, 'exclusive-white': .887, 'great-investment': 1, 'price-drop': .96, 'price-drop-white': .963, 'sold-box': .792, 'plate-sold-usa': .96, 'plate-exclusive-usa': .96, 'plate-sold-blue': .96, 'plate-exclusive-blue': .96, 'plate-sold-gold': .96, 'plate-exclusive-gold': .96, 'plate-sold-il': .96, 'plate-exclusive-il': .96, 'plate-new-usa': .96, 'plate-new-blue': .96, 'plate-new-gold': .96, 'plate-new-il': .96, 'stamp-sold': .96, 'stamp-new': .96 };
const ST_ROUND = ['great-investment', 'band-sold', 'band-exclusive', 'band-listed', 'band-rented', 'btn-hotdeal', 'btn-mustsee', 'emb-newbuild', 'emb-sold', 'emb-listed'];
function stCenter(k) {
  const card = $('.pprev .pcard'), cell = card?.querySelector('[data-pi]'); const s = ST_ROUND.includes(k) ? .22 : .29;
  if (!card || !cell) return { x: .5, y: .4, s };
  const c = card.getBoundingClientRect(), g = cell.parentElement.getBoundingClientRect();
  return { x: (g.left + g.width / 2 - c.left) / c.width, y: (g.top + g.height / 2 - c.top) / c.height, s };
}
function stPos(P) { return { ...ST_DEF[P.kind], ...{ s: ST_ROUND.includes(P.sticker) ? .22 : .29 }, ...(P.stPos?.[P.kind] || {}) }; }
// Feature icons, the same line set as the Dira Deals listing page
const FICON = {
  type: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  rooms: '<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21"/><path d="M3 21h18"/><circle cx="15" cy="12.5" r="1"/>',
  size: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 3.5v3M12 3.5v4M16 3.5v3M3.5 8h3M3.5 12h4M3.5 16h3"/>',
  floor: '<path d="M3 20h5v-4h4v-4h4V8h5"/>',
  parking: '<path d="M5 16.5V12l2-5h10l2 5v4.5z"/><path d="M5 16.5V19M19 16.5V19M5 12h14"/><circle cx="8.5" cy="14.3" r=".9"/><circle cx="15.5" cy="14.3" r=".9"/>',
  ppm: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/>',
  entry: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  cond: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  air: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  arnona: '<path d="M3 21h18M5 21V10M19 21V10M9 21v-7M15 21v-7"/><path d="M2.5 10 12 4l9.5 6z"/>',
  vaad: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
  exclusive: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  ready_now: '<circle cx="7.5" cy="15.5" r="3.5"/><path d="m10 13 9.5-9.5M16 7l2.5 2.5M13.5 9.5l2 2"/>',
  renovated: '<rect x="3" y="3.5" width="14" height="6" rx="1.5"/><path d="M17 6.5h2.5v5H11v3"/><rect x="9.8" y="14.5" width="2.4" height="6.5" rx="1"/>',
  sukkah_balcony: '<path d="M2.5 9h19M4.5 9 7 4.5h10L19.5 9"/><path d="M5 9v11.5M19 9v11.5M3 20.5h18"/><path d="M9 9v3M12 9v4M15 9v3"/>',
  safe_room: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  storage: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
  elevator: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M12 3v18"/><path d="m7 10.5 1.5-2 1.5 2M14 9l1.5 2 1.5-2"/>',
  shabbat_elevator: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M12 3v18"/><path d="M8.2 13.5v4M15.8 13.5v4"/><path d="M8.2 11.5c.9-.7.9-1.6 0-2.4-.9.8-.9 1.7 0 2.4zM15.8 11.5c.9-.7.9-1.6 0-2.4-.9.8-.9 1.7 0 2.4z"/>',
  garden: '<path d="M12 21v-8"/><path d="M12 13c0-4.2 3-6.5 7.5-6.5 0 4.2-3 6.5-7.5 6.5zM12 15.5c0-3.3-2.5-5.5-6.5-5.5 0 3.3 2.5 5.5 6.5 5.5z"/><path d="M7 21h10"/>',
  balcony: '<path d="M7 12.5V4h10v8.5"/><path d="M3 12.5h18M3 21h18M5 12.5V21M9 12.5V21M15 12.5V21M19 12.5V21"/>',
  view: '<path d="m2.5 20 6.5-10.5 4 6 3-4 5.5 8.5z"/><circle cx="17" cy="5.5" r="2"/>',
  ac: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
  accessible: '<circle cx="12.5" cy="4.5" r="1.6"/><path d="M10.5 8.5h3.5l.8 5.5h4.2l1.5 5"/><path d="M10 11.5a5 5 0 1 0 6 6.5"/>',
  furnished: '<path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5V11"/><path d="M3 12.5a2 2 0 0 1 4 0V15h10v-2.5a2 2 0 0 1 4 0V19H3z"/><path d="M5 19v2M19 19v2"/>',
};
function postCard(x, P) {
  const html = postCardBase(x, P).replace(/(class="pcard" dir="\w+" style=")/, '$1position:relative;');
  if (!P.sticker || !STICKERS.includes(P.sticker)) return html;
  const q = stPos(P);
  const st = `<img data-st src="stickers/${P.sticker}-${P.lang}.svg" alt="" draggable="false" style="position:absolute;left:${(q.x * 100).toFixed(2)}%;top:${(q.y * 100).toFixed(2)}%;width:${(q.s * 360).toFixed(1)}px;height:auto;transform:translate(-50%,-50%);z-index:5">`;
  return html.slice(0, html.lastIndexOf('</div>')) + st + '</div>';
}
const TAGMODE = () => window.__tagMode || (window.__tagPhoto ? 'photo' : 'above'); // Yossi 17 Dec: tag above the price (B)
const TAGROW = () => TAGMODE() === 'row'; // status tag sits on the price row (Yossi 17 Dec); window.__tagPhoto=1 shows the old on-photo tag for comparison
function postCardBase(x, P) {
  const story = P.kind === 'story', CW = 360, H = story ? 640 : 450, lang = P.lang, dir = lang === 'he' ? 'rtl' : 'ltr';
  const bg = P.bg, light = isLight(bg), fg = light ? '#1C1917' : '#FFFFFF', sub = light ? '#57534E' : 'rgba(255,255,255,.85)', line = light ? 'rgba(28,25,23,.14)' : 'rgba(255,255,255,.22)';
  const chipbg = light ? 'rgba(28,25,23,.07)' : 'rgba(255,255,255,.16)', tagfg = isLight(P.tag) ? '#1C1917' : '#FFFFFF';
  const FO = POST_FONTS[Math.min(P.font || 0, POST_FONTS.length - 1)], ff = FO[lang], hf = (lang === 'he' ? FO.headHe : FO.headEn) || ff, m = S.me || {}, head = inLang(P.headline ?? postHeadline(x, P), lang);
  const allF = [...(x.exclusive ? ['exclusive'] : []), ...(x.ready_now ? ['ready_now'] : []), ...(x.features || [])], feats = allF.slice(0, story ? 4 : 0), moreF = story ? allF.length - feats.length : 0;
  const FW = W[lang].feats, start = lang === 'he' ? 'right' : 'left';
  const chipI = k => FICON[k] ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${FICON[k]}</svg>` : '';
  const chips = feats.map(k => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;padding:4px 10px 4px 8px;border-radius:999px;background:${chipbg};color:${fg};white-space:nowrap">${chipI(k)}${esc(FW[k] || k)}</span>`).join('') + (moreF > 0 ? `<span style="font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;border:1px solid ${line};color:${sub};white-space:nowrap">${esc(lang === 'he' ? (moreF === 1 ? '+1 נוסף' : '+' + moreF + ' נוספים') : '+' + moreF + ' more')}</span>` : '');
  const tagEl = TAGMODE() !== 'photo' ? '' : `<span style="position:absolute;white-space:nowrap;top:12px;${start}:12px;background:${P.tag};color:${tagfg};font-size:13px;font-weight:600;letter-spacing:.06em;border-radius:6px;padding:5px 10px;font-family:${ff};box-shadow:0 2px 6px rgba(0,0,0,.18)">${esc(postTagText(x, lang))}</span>`;
  const tagIn = `<span style="flex:none;white-space:nowrap;background:${P.tag};color:${tagfg};font-size:13px;font-weight:600;letter-spacing:${lang === 'he' ? 0 : '.06em'};border-radius:6px;padding:6px 10px;font-family:${ff};line-height:1">${esc(postTagText(x, lang))}</span>`;
  const desc = story ? inLang((lang === 'he' ? x.description_he : x.description_en) || (x.lang === lang ? x.description : '') || '', lang) : '';
  const where = postWhere(x, lang);
  const brand = m.logo_url ? `<span style="flex:none;display:flex;align-items:center;justify-content:center;${light ? '' : 'background:#fff;border-radius:8px;padding:5px 8px;'}"><img src="${esc(m.logo_url)}" crossorigin="anonymous" alt="" style="max-height:${story ? 36 : 30}px;max-width:104px;object-fit:contain;display:block"></span>` : (m.office ? `<span style="font-size:13px;font-weight:600;color:${sub};max-width:130px;text-align:end;line-height:1.25">${esc(m.office)}</span>` : '');
  const agent = `<span style="display:flex;align-items:center;gap:10px;margin-top:${story ? 6 : 2}px;padding-top:${story ? 10 : 8}px;border-top:1px solid ${line}">${m.headshot_url ? `<img src="${esc(m.headshot_url)}" crossorigin="anonymous" alt="" style="width:${story ? 44 : 36}px;height:${story ? 44 : 36}px;border-radius:50%;object-fit:cover;flex:none">` : ''}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-size:${story ? 15 : 14}px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.name || '')}</span><span dir="ltr" style="font-size:${story ? 15 : 14}px;font-weight:600;text-align:${start}">${esc(m.phone || '')}</span>${postLink(m) ? `<span dir="ltr" style="font-size:${story ? 13 : 12}px;color:${sub};text-align:${start};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(postLink(m))}</span>` : ''}</span>${brand}</span>`;
  const info = `<div style="flex:none;display:flex;flex-direction:column;gap:${story ? 8 : 7}px;color:${fg}">
    ${head ? `<span style="font-size:${story ? 18 : 15}px;font-weight:${hf === ff ? 700 : 500};line-height:1.25;font-family:${hf}">${esc(head)}</span>` : ''}
    ${TAGMODE() === 'above' ? `<span style="display:flex">${tagIn}</span>` : ''}${TAGROW() ? `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px">` : ''}<b dir="ltr" style="font-family:${hf};font-size:${story ? 40 : 32}px;font-weight:${hf === ff ? 800 : 400};line-height:1;text-align:${start};letter-spacing:-.01em">${esc(postPrice(x, lang))}</b>${TAGROW() ? `${tagIn}</div>` : ''}
    ${where ? `<span style="font-size:${story ? 17 : 16}px;font-weight:600;line-height:1.25;margin-top:-2px">${esc(where)}</span>` : ''}
    <span style="font-size:${story ? 16 : 15}px;color:${sub};font-weight:500">${esc(postFacts(x, lang, story))}</span>
    ${chips ? `<span style="display:flex;flex-wrap:wrap;gap:5px">${chips}</span>` : ''}
    ${desc ? `<span style="font-size:14px;line-height:1.45;color:${sub};display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(desc)}</span>` : ''}
    ${agent}</div>`;
  const border = bg.toUpperCase() === '#FFFFFF' ? 'box-shadow:inset 0 0 0 1px #E7E5E4;' : '';
  if (P.style === 'full') return `<div class="pcard" dir="${dir}" style="width:${CW}px;height:${H}px;background:${bg};${border}display:flex;flex-direction:column;font-family:${ff};overflow:hidden"><div style="position:relative;flex:1;min-height:0">${postGrid(P.photos, 3, bg, 0, P.crops)}${tagEl}</div><div style="padding:12px 14px 14px">${info}</div></div>`;
  if (P.style === 'fade') {
    // Fade: the photo fills the whole card and the text sits on a fade into the chosen color.
    const fade = `linear-gradient(to bottom, ${bg}00 0%, ${bg}B3 ${story ? 42 : 30}%, ${bg}F2 ${story ? 62 : 52}%, ${bg} 100%)`;
    return `<div class="pcard" dir="${dir}" style="position:relative;width:${CW}px;height:${H}px;background:${bg};font-family:${ff};overflow:hidden">${postGrid(P.photos, 3, bg, 0, P.crops)}<div style="position:absolute;left:0;right:0;bottom:0;padding:${story ? '150px 18px 22px' : '90px 16px 16px'};background:${fade}">${info}</div>${tagEl}</div>`;
  }
  return `<div class="pcard" dir="${dir}" style="width:${CW}px;height:${H}px;background:${bg};${border}display:flex;flex-direction:column;padding:14px;box-sizing:border-box;gap:12px;font-family:${ff};overflow:hidden"><div style="position:relative;flex:1;min-height:0">${postGrid(P.photos, 4, bg, 8, P.crops)}${tagEl}</div>${info}</div>`;
}

function newPost(x) {
  const last = S.posts?.[0]?.settings || {};
  const lang = x.lang === 'he' || (!x.title_en && x.title_he) ? 'he' : (x.lang || S.lang);
  const P = { kind: 'post', style: last.style || 'framed', photos: (x.photos || []).slice(0, 4), bg: last.bg || '#FFFFFF', tag: last.tag || '#0A6CD6', font: last.font || 0, lang, caption: null, addToListing: true };
  P.caption = postCaption(x, P.lang); return P;
}
function postGate(x) {
  const w = t(), me = !!S.me?.hidden;
  return backHeader(w.p_title, '#/listings') + `<main><section class="card gate">
  <span class="gate-ic">${IC.eyeOff}</span>
  <h2>${esc(me ? w.pg_meH : w.pg_h)}</h2>
  <p>${esc(me ? w.pg_meP : w.pg_p)}</p>
  <button class="gate-link" data-a="${me ? 'hm-off' : 'm-show'}" data-id="${x.id}">${IC.eye}${esc(me ? w.pg_meBtn : w.pg_btn)}</button>
  <a class="gate-back" href="#/listings"><span class="ar" aria-hidden="true">←</span>${esc(w.pg_back)}</a></section></main>`;
}
function vPost(listingId, postId) {
  const w = t(), x = S.listings.find(l => l.id === listingId); if (!x) { setTimeout(() => go('#/listings')); return ''; }
  // Posts are free because the listing is on Dira Deals (Yossi 22 Dec): a hidden listing or a hidden agent can't make new posts. Sold/rented still can.
  if (!postId && x.status === 'active' && offSite(x)) return postGate(x);
  loadPostFonts();
  if (!S.post || S.post.listingId !== listingId || S.post.postId !== (postId || null)) {
    const saved = postId && S.posts.find(p => p.id === postId);
    S.post = { listingId, postId: postId || null, P: saved ? { ...newPost(x), ...saved.settings, kind: saved.kind } : newPost(x), capEdit: false, busy: '' };
  }
  if (S.autoOut) { S.autoOut = false; setTimeout(() => postOut(), 300); }
  const { P } = S.post, story = P.kind === 'story';
  const room = Math.min(358, (document.documentElement.clientWidth || 390) - 32), pw = story ? Math.min(250, room) : room, sc = pw / 360, ph = (story ? 640 : 450) * sc;
  const all = [...new Set([...(x.photos || []), ...P.photos])];
  const sw = (list, cur, a) => `<div class="swatches" style="grid-template-columns:repeat(${list.length + 1 > 12 ? 7 : 6},38px)">${list.map(c => `<button class="sw" style="background:${c}" aria-label="${c}" aria-pressed="${cur.toUpperCase() === c.toUpperCase()}" data-a="${a}" data-v="${c}"></button>`).join('')}<label class="sw custom" aria-label="${esc(w.p_custom)}" ${list.some(c => c.toUpperCase() === cur.toUpperCase()) ? '' : `aria-pressed="true" style="background:${cur}"`}>${list.some(c => c.toUpperCase() === cur.toUpperCase()) ? '+' : ''}<input type="color" value="${cur}" data-a="${a}-custom"></label></div>`;
  const tile = (k, name, svg) => `<button class="stile" aria-pressed="${P.style === k}" data-a="p-style" data-v="${k}">${svg}<span>${esc(name)}</span></button>`;
  const fr = '<svg width="34" height="40" viewBox="0 0 28 34" aria-hidden="true"><rect x=".75" y=".75" width="26.5" height="32.5" rx="3" fill="#fff" stroke="#A8A29E" stroke-width="1.5"/><rect x="4.5" y="4.5" width="19" height="15" rx="1.5" fill="#78716C"/><rect x="4.5" y="23" width="12" height="2.5" rx="1" fill="#A8A29E"/><rect x="4.5" y="27.5" width="8" height="2.5" rx="1" fill="#D6D3D1"/></svg>';
  const fp = '<svg width="34" height="40" viewBox="0 0 28 34" aria-hidden="true"><rect x=".75" y=".75" width="26.5" height="32.5" rx="3" fill="#fff" stroke="#A8A29E" stroke-width="1.5"/><path d="M3.75 .75h20.5a3 3 0 0 1 3 3V20H.75V3.75a3 3 0 0 1 3-3z" fill="#78716C"/><rect x="4.5" y="23" width="12" height="2.5" rx="1" fill="#A8A29E"/><rect x="4.5" y="27.5" width="8" height="2.5" rx="1" fill="#D6D3D1"/></svg>';
  const fd = '<svg width="34" height="40" viewBox="0 0 28 34" aria-hidden="true"><defs><linearGradient id="fdg" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#78716C"/><stop offset=".75" stop-color="#fff"/></linearGradient></defs><rect x=".75" y=".75" width="26.5" height="32.5" rx="3" fill="url(#fdg)" stroke="#A8A29E" stroke-width="1.5"/><rect x="4.5" y="23" width="12" height="2.5" rx="1" fill="#A8A29E"/><rect x="4.5" y="27.5" width="8" height="2.5" rx="1" fill="#D6D3D1"/></svg>';
  const fonts = POST_FONTS.map((f, i) => `<button class="ftile" aria-pressed="${Math.min(P.font || 0, POST_FONTS.length - 1) === i}" data-a="p-font" data-v="${i}"><span style="font-family:${(P.lang === 'he' ? f.headHe : f.headEn) || f[P.lang]};font-size:26px;font-weight:600">${P.lang === 'he' ? 'אב' : 'Aa'}</span><span class="fn">${esc(w.p_fonts[i])}</span></button>`).join('');
  const strip = all.map(u => { const i = P.photos.indexOf(u); return `<button class="ptile${i >= 0 ? ' on' : ''}" data-a="p-photo" data-v="${esc(u)}" aria-pressed="${i >= 0}"><img src="${esc(u)}" alt="">${i >= 0 ? `<span class="num">${i + 1}</span>` : '<span class="num off"></span>'}</button>`; }).join('');
  const sec = (title, inner, extra = '') => `<section class="psec"><div class="psec-h"><h2>${esc(title)}</h2>${extra}</div>${inner}</section>`;
  return backHeader(w.p_title, postId ? '#/posts' : '#/listings').replace('</h1>', `</h1>${postId ? `<button class="iconbtn" data-a="p-del" aria-label="${esc(w.p_delete)}" style="margin-inline-start:auto">${IC.trash}</button>` : ''}`) + `<main style="gap:14px;padding-bottom:120px">
  <div class="ptop"><div class="seg" style="grid-template-columns:1fr 1fr;flex:1"><button aria-pressed="${!story}" data-a="p-kind" data-v="post">${esc(w.p_post)}</button><button aria-pressed="${story}" data-a="p-kind" data-v="story">${esc(w.p_story)}</button></div><button class="stbtn" data-a="p-stsheet" aria-label="${esc(w.p_sticker)}" title="${esc(w.p_sticker)}">${IC.sticker}</button></div>
  <div class="pprev" style="width:${pw}px;height:${ph}px;direction:ltr"><div style="transform:scale(${sc});transform-origin:top left;width:360px">${postCard(x, P)}</div></div>
  <button class="linkbtn peditL" data-a="p-editL" data-id="${x.id}">${esc(w.p_editL)}</button>
  <div class="plinkrow"><span>${postLink(S.me) ? `<bdi dir="ltr">${esc(postLink(S.me))}</bdi>` : esc(w.plNo)}</span><button class="link" data-a="pl-sheet">${esc(w.plChange)}</button></div>
  <div class="card ppanel">
  ${sec(w.p_style, `<div class="sgrid">${tile('framed', w.p_framed, fr)}${tile('full', w.p_full, fp)}${tile('fade', w.p_fade, fd)}</div>`)}
  ${sec(w.photos, `<div class="pstrip-w"><div class="pstrip">${strip}<label class="ptile add">${I('<path d="M12 5v14M5 12h14"/>', 22)}<span>${esc(w.p_addPhoto)}</span><input type="file" accept="image/*" multiple data-a="p-upload" hidden></label></div></div><p class="help">${esc(w.p_photosHelp)}</p><label class="switch"><input type="checkbox" data-a="p-addlisting" ${P.addToListing ? 'checked' : ''}><span>${esc(w.p_alsoListing)}</span></label>`)}
  ${sec(w.p_bg, sw(POST_BG, P.bg, 'p-bg'))}
  ${sec(w.p_tag, sw(POST_TAG, P.tag, 'p-tag'))}
  ${sec(w.p_font, `<div class="fgrid">${fonts}</div>`)}
  ${sec(w.lang, `<div class="seg" style="grid-template-columns:1fr 1fr"><button aria-pressed="${P.lang === 'en'}" data-a="p-lang" data-v="en">English</button><button aria-pressed="${P.lang === 'he'}" data-a="p-lang" data-v="he">עברית</button></div>${!postHeadline(x, P) && (x.title_en || x.title_he || x.headline) ? `<button class="btn soft sm" data-a="p-translate" ${S.post.busy === 'tr' ? 'disabled' : ''}>${IC.spark}${esc(S.post.busy === 'tr' ? w.reading : w.p_translate)}</button>` : ''}`)}
  ${sec(w.p_caption, S.post.capEdit ? `<textarea class="inp" rows="6" data-a="p-cap" dir="auto">${esc(P.caption)}</textarea>` : `<p class="pcap" dir="auto">${esc(P.caption)}</p>`, `<button class="linkbtn" data-a="p-capedit">${esc(S.post.capEdit ? w.done : w.edit)}</button>`)}
  </div></main>
  <div class="bottombar"><div class="in" style="display:grid;grid-template-columns:1fr 1.6fr;gap:10px"><button class="btn ghost" style="min-height:52px" data-a="p-keep" ${S.post.busy ? 'disabled' : ''}>${S.post.busy === 'keep' ? '<span class="spin sm"></span>' : IC.bookmark}${esc(w.p_keep)}</button><button class="btn pri" style="min-height:52px" data-a="p-out" ${S.post.busy ? 'disabled' : ''}>${S.post.busy === 'out' ? '<span class="spin sm" style="border-color:rgba(255,255,255,.4);border-top-color:#fff"></span>' : IC.share}${esc(w.p_out)}</button></div></div>`;
}
async function postImage(x, P) {
  const { domToBlob } = await import('./vendor/screenshot.min.js');
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none';
  box.innerHTML = postCard(x, P); document.body.appendChild(box);
  try {
    await document.fonts?.ready;
    await Promise.all([...box.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    return await domToBlob(box.firstElementChild, { scale: 3, type: 'image/jpeg', quality: 0.92, backgroundColor: P.bg });
  } finally { box.remove(); }
}
async function savePost(x, P, blob) {
  const thumb = await resize(blob, 540);
  const row = { listing_id: x.id, kind: P.kind, settings: { ...P, headline: undefined } };
  let rec = S.post.postId ? S.posts.find(p => p.id === S.post.postId) : null;
  try {
    const url = await db.upload(`${S.me.id}/posts/${rid()}.jpg`, thumb);
    rec = rec ? await db.updatePost(rec.id, { ...row, thumb_url: url }) : await db.insertPost({ ...row, thumb_url: url });
    S.posts = [rec, ...S.posts.filter(p => p.id !== rec.id)]; S.post.postId = rec.id;
    history.replaceState(null, '', '#/post/' + x.id + '/' + rec.id); S.lastH = location.hash;
  } catch (e) { console.error(e); }
}
// Move and zoom photos on the preview: hold a photo, then drag; pinch to zoom. Mouse: drag, wheel to zoom.
function cellAt(x, y) { return document.elementsFromPoint(x, y).find(e => e.dataset && e.dataset.pi != null && e.closest('.pprev')); }
function bindPreview() {
  const box = $('.pprev'); if (!box || box.dataset.bound) return; box.dataset.bound = 1;
  let g = null, timer = 0;
  const crop = cell => { const P = S.post.P, u = P.photos[+cell.dataset.pi]; P.crops ||= {}; return (P.crops[u] ||= { x: 50, y: 50, z: 1 }); };
  const paint = () => { const im = g.cell.querySelector('img'); im.style.objectPosition = `${g.c.x}% ${g.c.y}%`; im.style.transform = `scale(${g.c.z})`; im.style.transformOrigin = `${g.c.x}% ${g.c.y}%`; };
  const start = (cell, pts) => { g = { cell, c: crop(cell), pts, x0: g?.c?.x, on: true }; g.base = { ...g.c }; cell.classList.add('pmove'); navigator.vibrate?.(8); };
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const mid = t => ({ x: (t[0].clientX + (t[1] || t[0]).clientX) / 2, y: (t[0].clientY + (t[1] || t[0]).clientY) / 2 });
  const move = (pt, d) => { const r = g.cell.getBoundingClientRect(), k = 100 / g.c.z;
    g.c.x = Math.max(0, Math.min(100, g.base.x - (pt.x - g.p0.x) / r.width * k));
    g.c.y = Math.max(0, Math.min(100, g.base.y - (pt.y - g.p0.y) / r.height * k));
    if (d) g.c.z = Math.max(1, Math.min(3, g.base.z * d / g.d0)); paint(); };
  const end = () => { clearTimeout(timer); if (g?.on) { g.cell.classList.remove('pmove'); g = null; render(); } else g = null; };
  // Sticker: drag right away, pinch to resize
  const stEl = () => box.querySelector('[data-st]');
  let sg = null;
  const bin = () => box.querySelector('.stbin') || box.appendChild(Object.assign(document.createElement('div'), { className: 'stbin', innerHTML: IC.trash }));
  const overBin = pt => { const r = bin().getBoundingClientRect(); return pt.x > r.left - 14 && pt.x < r.right + 14 && pt.y > r.top - 14 && pt.y < r.bottom + 14; };
  const stStart = (pt, d) => { const P = S.post.P, card = box.querySelector('.pcard').getBoundingClientRect(); sg = { base: stPos(P), p0: pt, d0: d || 0, card, last: pt }; stEl().classList.add('pmove'); bin().classList.add('on'); };
  const stMove = (pt, d) => { const P = S.post.P, q = { ...sg.base };
    q.x = Math.max(0, Math.min(1, q.x + (pt.x - sg.p0.x) / sg.card.width)); q.y = Math.max(0, Math.min(1, q.y + (pt.y - sg.p0.y) / sg.card.height));
    if (d && sg.d0) { q.s = Math.max(.12, Math.min(.9, sg.base.s * d / sg.d0)); sg.pinched = true; }
    P.stPos ||= {}; P.stPos[P.kind] = q; const el = stEl(); el.style.left = q.x * 100 + '%'; el.style.top = q.y * 100 + '%'; el.style.width = q.s * 360 + 'px';
    sg.last = pt; const o = !d && overBin(pt); bin().classList.toggle('hot', o); el.style.opacity = o ? '.45' : ''; };
  const stEnd = () => { if (sg) { const P = S.post.P; if (overBin(sg.last) && !sg.pinched) { P.sticker = null; if (P.stPos) delete P.stPos[P.kind]; } sg = null; render(); } };
  box.addEventListener('touchstart', e => {
    const t = e.touches, onSt = e.target.closest?.('[data-st]') || (sg && t.length === 2);
    if (onSt && stEl()) { e.preventDefault(); clearTimeout(timer); g = null; stStart(mid(t), t.length === 2 ? dist(t) : 0); return; }
    if (sg) return;
    const cell = cellAt(t[0].clientX, t[0].clientY); if (!cell) return;
    if (t.length === 2) { clearTimeout(timer); if (!g?.on) start(cell); g.base = { ...g.c }; g.p0 = mid(t); g.d0 = dist(t); e.preventDefault(); return; }
    g = { cell, on: false, p0: mid(t) };
    timer = setTimeout(() => { if (g && !g.on) { const p0 = g.p0; start(cell); g.p0 = p0; } }, 350);
  }, { passive: false });
  box.addEventListener('touchmove', e => {
    if (sg) { e.preventDefault(); const t = e.touches; stMove(mid(t), t.length === 2 ? dist(t) : 0); return; }
    if (!g) return; const t = e.touches;
    if (!g.on) { const m = mid(t); if (Math.hypot(m.x - g.p0.x, m.y - g.p0.y) > 8) { clearTimeout(timer); g = null; } return; }
    e.preventDefault();
    if (t.length === 2) { if (!g.d0) { g.base = { ...g.c }; g.p0 = mid(t); g.d0 = dist(t); } move(mid(t), dist(t)); }
    else { if (g.d0) { g.base = { ...g.c }; g.p0 = mid(t); g.d0 = 0; } move(mid(t)); }
  }, { passive: false });
  box.addEventListener('touchend', e => { if (sg) { if (e.touches.length === 0) stEnd(); else stStart(mid(e.touches), 0); return; } if (e.touches.length === 0) end(); else if (g?.on && e.touches.length === 1) { g.base = { ...g.c }; g.p0 = mid(e.touches); g.d0 = 0; } });
  box.addEventListener('touchcancel', () => { stEnd(); end(); });
  box.addEventListener('contextmenu', e => { if (cellAt(e.clientX, e.clientY)) e.preventDefault(); });
  box.addEventListener('mousedown', e => {
    if (e.target.closest('[data-st]')) { e.preventDefault(); stStart({ x: e.clientX, y: e.clientY });
      const mm = ev => stMove({ x: ev.clientX, y: ev.clientY }), mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); stEnd(); };
      addEventListener('mousemove', mm); addEventListener('mouseup', mu); return; }
    const cell = cellAt(e.clientX, e.clientY); if (!cell) return; e.preventDefault(); start(cell); g.p0 = { x: e.clientX, y: e.clientY };
    const mm = ev => move({ x: ev.clientX, y: ev.clientY }), mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); end(); };
    addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
  let wt; box.addEventListener('wheel', e => {
    if (e.target.closest('[data-st]')) { e.preventDefault(); const P = S.post.P, q = stPos(P); q.s = Math.max(.15, Math.min(.9, q.s * (e.deltaY < 0 ? 1.06 : 1 / 1.06))); P.stPos ||= {}; P.stPos[P.kind] = q; stEl().style.width = q.s * 360 + 'px'; clearTimeout(wt); wt = setTimeout(render, 400); return; }
    const cell = cellAt(e.clientX, e.clientY); if (!cell) return; e.preventDefault();
    const c = crop(cell); c.z = Math.max(1, Math.min(3, c.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); g = { cell, c }; paint(); g = null; clearTimeout(wt); wt = setTimeout(render, 400); }, { passive: false });
}
// One-time gesture hints on the preview (shown once per phone, gone on the first touch)
function coach(kind) {
  const box = $('.pprev'); if (!box || box.querySelector('.coach')) return;
  const key = kind === 'st' ? 'ds-hint-st' : 'ds-hint-photo'; let seen = false; try { seen = !!localStorage.getItem(key); } catch {}
  if (seen) return;
  const target = kind === 'st' ? box.querySelector('[data-st]') : box.querySelector('[data-pi]'); if (!target) return;
  const b = box.getBoundingClientRect();
  // photo hint: centered on the whole photo area, not on one photo
  const rs = kind === 'st' ? [target.getBoundingClientRect()] : [...box.querySelectorAll('[data-pi]')].map(n => n.getBoundingClientRect());
  const L = Math.min(...rs.map(q => q.left)), T = Math.min(...rs.map(q => q.top)), R2 = Math.max(...rs.map(q => q.right)), B2 = Math.max(...rs.map(q => q.bottom));
  const r = { left: L, top: T, width: R2 - L, height: B2 - T };
  const el = document.createElement('div'); el.className = 'coach'; el.setAttribute('aria-hidden', 'true');
  el.style.left = (r.left - b.left + r.width / 2) + 'px'; el.style.top = (r.top - b.top + r.height / 2) + 'px';
  el.innerHTML = `<span class="c-hand"><i class="c-dot a"></i><i class="c-dot b"></i>${I('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-4-2l-3-4a1.5 1.5 0 0 1 2.3-1.9L9 14V11"/>', 30)}</span><span class="c-txt">${esc(kind === 'st' ? t().p_hintSt : t().p_hintPhoto)}</span>`;
  box.appendChild(el);
  // keep the text pill inside the card while the hand stays on the photo
  const tx = el.querySelector('.c-txt'), tr = tx.getBoundingClientRect(), pad = 10;
  const dx = Math.max(b.left + pad - tr.left, 0) + Math.min(b.right - pad - tr.right, 0); if (dx) tx.style.transform = `translateX(${dx}px)`;
  const done = () => { try { localStorage.setItem(key, '1'); } catch {} el.classList.add('out'); setTimeout(() => el.remove(), 300); box.removeEventListener('pointerdown', done, true); box.removeEventListener('touchstart', done, true); };
  box.addEventListener('pointerdown', done, true); box.addEventListener('touchstart', done, { capture: true, passive: true }); setTimeout(done, 6000);
}
function postKey(P) { const { caption, ...r } = P; return S.post.listingId + JSON.stringify(r); }
let preT;
// Build the image in the background, so Share can open the share sheet right on the tap (iPhone needs that)
function prerender() {
  clearTimeout(preT); const P = S.post?.P; if (!P || !P.photos.length) return;
  const k = postKey(P); if (S.post.ready?.key === k || S.post.pending === k) return;
  preT = setTimeout(async () => {
    if (!S.post) return; const P = S.post.P, k = postKey(P), x = S.listings.find(l => l.id === S.post.listingId);
    S.post.pending = k;
    try { const blob = await postImage(x, P); if (S.post && postKey(S.post.P) === k) S.post.ready = { key: k, blob }; } catch (e) { console.error(e); }
    if (S.post && S.post.pending === k) S.post.pending = '';
  }, 600);
}
function canShareFiles() { try { return !!navigator.canShare?.({ files: [new File([new Blob(['x'], { type: 'image/jpeg' })], 'a.jpg', { type: 'image/jpeg' })] }); } catch { return false; } }
function postName(x, P) { return `dira-${(x.street || 'listing').replace(/[^\w֐-׿]+/g, '-').toLowerCase()}-${P.kind}.jpg`; }
// Must run straight from a tap, with nothing awaited before navigator.share
function postKept() { const w = t(); toast(w.p_kept, 4000, { label: w.p_view, fn: () => go('#/posts') }); }
function postReady() {
  const P = S.post.P, x = S.listings.find(l => l.id === S.post.listingId);
  if (S.post.ready?.key === postKey(P)) return Promise.resolve(S.post.ready.blob);
  const k = postKey(P); return postImage(x, P).then(blob => { if (S.post) S.post.ready = { key: k, blob }; return blob; });
}
async function postKeep() {
  const w = t(), P = S.post.P, x = S.listings.find(l => l.id === S.post.listingId);
  if (!P.photos.length) return toast(w.p_needPhoto);
  S.post.busy = 'keep'; render();
  try { const blob = await postReady(); await savePost(x, P, blob); postKept(); } catch (e) { console.error(e); toast(w.err); }
  if (S.post) { S.post.busy = ''; render(); }
}
// Share or download: the sheet's buttons are the tap that opens the phone's share sheet, so the image is built first.
function postOut() {
  const w = t(), P = S.post.P; if (!P.photos.length) return toast(w.p_needPhoto);
  const phone = canShareFiles();
  const opt = (k, ic, h, sub) => `<button class="mi popt" data-a="p-go" data-v="${k}" disabled><span class="pic">${ic}</span><span style="flex:1;display:flex;flex-direction:column;gap:2px;text-align:start"><b>${esc(h)}</b><small>${esc(sub)}</small></span></button>`;
  sheet(`<h2 style="font-size:20px;font-weight:600;color:var(--ink);margin:4px 4px 8px">${esc(w.p_out)}</h2>${opt('share', IC.share, w.p_o1, w.p_o1s)}${opt('save', IC.dl, phone ? w.p_o2 : w.p_o2d, phone ? w.p_o2s : w.p_o2ds)}<p class="help center" style="margin:12px 0 0" data-pready>${esc(w.p_working)}</p>`);
  postReady().then(() => { document.querySelectorAll('.popt').forEach(b => b.disabled = false); const p = $('[data-pready]'); if (p) p.textContent = w.p_either; }).catch(e => { console.error(e); closeSheet(); toast(w.err); });
}
function postDeliver(kind) {
  const w = t(), x = S.listings.find(l => l.id === S.post.listingId), P = S.post.P, blob = S.post.ready.blob, name = postName(x, P);
  const done = () => savePost(x, P, blob).then(() => { if (kind === 'share') toast(w.p_capCopied + ' · ' + w.p_kept, 4500, { label: w.p_view, fn: () => go('#/posts') }); else postKept(); });
  if (kind === 'share') navigator.clipboard?.writeText(P.caption).catch(() => {});
  if (canShareFiles()) {
    navigator.share({ files: [new File([blob], name, { type: 'image/jpeg' })] }).then(done).catch(e => { if (e.name !== 'AbortError') { console.error(e); toast(w.err); } else savePost(x, P, blob); });
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    done();
  }
}
async function postUpload(files) {
  const w = t(), x = S.listings.find(l => l.id === S.post.listingId), P = S.post.P;
  for (const f of files) {
    try {
      const b = await resize(f, 1600), url = await db.upload(`${S.me.id}/${x.id}/${rid()}.jpg`, b);
      if (P.addToListing) { replaceListing(await db.update(x.id, { photos: [...(x.photos || []), url], main_photo_url: x.main_photo_url || url })); }
      if (P.photos.length < 4) P.photos.push(url); else P.extra = [...(P.extra || []), url];
    } catch (e) { console.error(e); toast(w.err); }
  }
  render();
}
async function postTranslate() {
  const x = S.listings.find(l => l.id === S.post.listingId), P = S.post.P, from = x.title_en || x.title_he || x.headline;
  S.post.busy = 'tr'; render();
  try {
    const desc = x.description_en || x.description_he || x.description || '';
    const r = await ai({ mode: 'translate', fields: { headline: from, ...(desc ? { description: desc } : {}) }, to: P.lang });
    const f = r.fields || {};
    if (inLang(f.headline, P.lang)) { const up = { ['title_' + P.lang]: f.headline.slice(0, 60) }; if (inLang(f.description, P.lang)) up['description_' + P.lang] = f.description; replaceListing(await db.update(x.id, up)); P.caption = postCaption(S.listings.find(l => l.id === x.id), P.lang); }
  } catch (e) { toast(t().aiFail); }
  S.post.busy = ''; render();
}
function vPostsGrid() {
  const w = t();
  if (!S.posts.length) return '';
  return `<div class="pgrid">${S.posts.map(p => { const x = S.listings.find(l => l.id === p.listing_id); return `<a class="pthumb" href="#/post/${p.listing_id}/${p.id}" data-a="pm" data-id="${p.id}"><span class="im ${p.kind}">${p.thumb_url ? `<img src="${esc(p.thumb_url)}" alt="" loading="lazy">` : ''}${p.kind === 'story' ? `<span class="kind">${esc(w.p_story)}</span>` : ''}</span><span class="cap" dir="auto">${esc(x ? addrLine(x) : '')}</span><span class="small">${esc(ago(p.updated_at || p.created_at))}</span></a>`; }).join('')}</div>`;
}


/* ---------- videos: record or upload a 60-second clip, publish it to Dira Deals ---------- */
const VMAX = 60, VBYTES = 48 * 1024 * 1024;
const fmtDur = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function vStatus(v) {
  const w = t();
  const pro = isPro(S.me);
  // Free agents: intro shows only on their own page; listing videos stay in the app until they're Pro.
  if (!pro && v.kind === 'about') return v.on_page ? [w.v_stC, '#1A66FF'] : [w.v_stOff, '#A8A29E'];
  if (!pro && (v.on_listing || v.on_page)) return [S.lang === 'he' ? 'באפליקציה · עם פרו בעמוד הנכס' : 'In your app · on the listing page with Pro', '#A8A29E'];
  if (v.kind === 'about') { if (!v.on_page) return [w.v_stOff, '#A8A29E']; if (v.home_status === 'approved') return [w.v_stA, '#16A34A']; if (v.home_status === 'review') return [w.v_stIntroR, '#D97706']; if (v.home_status === 'rejected') return [w.v_stR, '#1A66FF']; return [w.v_stC, '#1A66FF']; }
  return v.on_listing || v.on_page ? [w.v_stL, '#1A66FF'] : [w.v_stApp, '#A8A29E'];
}
const vThumb = (v, extra = '') => `<span class="vth"${extra}>${v.poster_url ? `<img src="${esc(v.poster_url)}" alt="" loading="lazy">` : ''}<span class="sh"></span><span class="tm" dir="ltr">${fmtDur(v.duration_s)}</span><span class="pl">${IC.play}</span>${v.title ? `<span class="vt">${esc(v.title)}</span>` : ''}</span>`;
/* ---------- Buyers: buyer requests from Dira Deals (database functions agent_requests / agent_send_homes / agent_set_areas) ---------- */
const BWT = {
  en: { tab: 'Leads', h: 'Leads', p: '', emH: 'No buyer requests yet', emP: "When a Dira Deals buyer is looking in your areas, it shows up here and we email you.",
    areas: 'Your areas', areasAll: 'All of Beit Shemesh', change: 'Change', all: 'All', fNew: 'New', fSent: 'Sent', fInt: 'Interested',
    buyer: n => 'Buyer #' + n, toBuy: 'To buy', toRent: 'To rent', isNew: 'New', updated: 'Updated', rooms: (a, b) => b && b !== a ? `${a}–${b} rooms` : `${a}+ rooms`, upTo: p => 'up to ' + p, perMonth: '/month',
    move: { m3: 'Moving in the next 3 months', m6: 'Moving in 3–6 months', m12: 'Moving in 6–12 months', look: 'Just looking' },
    where: { il: 'In Israel', abroad: 'Abroad' }, mort: { ok: 'Mortgage approved', cash: 'Paying cash', no: 'No mortgage approval yet', ns: 'Not sure about the mortgage' }, empty: 'No buyer requests in your areas right now. We\'ll email you when one comes in.', full: 'Five agents already replied to this request.',
    replied: (n, m) => `${n} of ${m} agents replied`, send: 'Send homes', sentL: (n, d) => `You sent ${n} homes · ${d}`, waiting: 'Waiting for the buyer to choose.', more: 'Send more',
    intH: (nm, a) => `${nm} is interested in ${a}`, intP: 'You now have each other\'s details. Reach out today.', call: 'Call', wa: 'WhatsApp',
    sH: n => 'Send homes to Buyer #' + n, pick: 'Your homes that fit this search', fits: 'Fits', fArea: 'area', fRooms: 'rooms', fPrice: 'price', outside: 'Not what they asked for', noFit: 'None of your homes fit this search yet.', otherN: n => n === 1 ? '1 other home doesn\'t fit this search.' : `${n} other homes don't fit this search.`,
    offH: 'A home that isn\'t online yet', soon: 'Soon', note: 'A short note (optional)', notePh: 'e.g. This one just came in, 2 minutes from the shul.',
    sendHelp: 'The buyer sees these homes with your name, photo and office. You get their details if they\'re interested.', sendN: n => n === 1 ? 'Send 1 home' : `Send ${n} homes`, sendPick: 'Pick a home to send', sentT: 'Sent. We\'ll tell you if the buyer is interested.',
    arH: 'Your areas', arP: 'Requests in these areas come first and notify you. Your areas also show on your Dira Deals page.', city: 'City', arAll: 'All of Beit Shemesh', arSome: 'Neighbourhoods', arNote: 'Requests from the rest of Beit Shemesh still show, further down the list.', save: 'Save', saved: 'Saved',
    ago: { h2: '2 hours ago', h5: '5 hours ago', d1: 'Yesterday', d2: '2 days ago', d4: '4 days ago' } },
  he: { tab: 'לידים', h: 'לידים', p: '', emH: 'עוד אין בקשות של קונים', emP: 'כשקונה מ-Dira Deals יחפש באזורים שלכם, הבקשה תופיע כאן ונשלח לכם מייל.',
    areas: 'האזורים שלכם', areasAll: 'כל בית שמש', change: 'שינוי', all: 'הכל', fNew: 'חדשים', fSent: 'נשלחו', fInt: 'מתעניינים',
    buyer: n => 'קונה #' + n, toBuy: 'לקנייה', toRent: 'לשכירות', isNew: 'חדש', updated: 'עודכן', rooms: (a, b) => b && b !== a ? `\u2066${a}–${b}\u2069 חדרים` : `\u2066${a}+\u2069 חדרים`, upTo: p => 'עד ' + p, perMonth: '/חודש',
    move: { m3: 'עוברים בשלושת החודשים הקרובים', m6: 'עוברים בעוד 3–6 חודשים', m12: 'עוברים בעוד 6–12 חודשים', look: 'רק מסתכלים' },
    where: { il: 'בארץ', abroad: 'בחו״ל' }, mort: { ok: 'משכנתא מאושרת', cash: 'משלמים במזומן', no: 'עוד בלי אישור משכנתא', ns: 'לא בטוחים לגבי משכנתא' }, empty: 'אין כרגע בקשות של קונים באזורים שלכם. נשלח לכם מייל כשתגיע אחת.', full: 'חמישה סוכנים כבר ענו לבקשה הזו.',
    replied: (n, m) => `${n} מתוך ${m} סוכנים ענו`, send: 'שליחת נכסים', sentL: (n, d) => `שלחתם ${n} נכסים · ${d}`, waiting: 'מחכים שהקונה יבחר.', more: 'שליחת עוד',
    intH: (nm, a) => `${nm} מתעניינת ב${a}`, intP: 'עכשיו יש לכם את הפרטים אחד של השני. כדאי ליצור קשר היום.', call: 'שיחה', wa: 'וואטסאפ',
    sH: n => 'שליחת נכסים לקונה #' + n, pick: 'הנכסים שלכם שמתאימים לחיפוש', fits: 'מתאים', fArea: 'אזור', fRooms: 'חדרים', fPrice: 'מחיר', outside: 'לא מה שביקשו', noFit: 'עוד אין לכם נכסים שמתאימים לחיפוש הזה.', otherN: n => n === 1 ? 'נכס אחד נוסף לא מתאים לחיפוש.' : `${n} נכסים נוספים לא מתאימים לחיפוש.`,
    offH: 'נכס שעוד לא באתר', soon: 'בקרוב', note: 'הודעה קצרה (לא חובה)', notePh: 'לדוגמה: הנכס הזה רק נכנס, שתי דקות מבית הכנסת.',
    sendHelp: 'הקונה רואה את הנכסים עם השם, התמונה והמשרד שלכם. אם הוא מתעניין, אתם מקבלים את הפרטים שלו.', sendN: n => n === 1 ? 'שליחת נכס אחד' : `שליחת ${n} נכסים`, sendPick: 'בחרו נכס לשליחה', sentT: 'נשלח. נעדכן אתכם אם הקונה מתעניין.',
    arH: 'האזורים שלכם', arP: 'בקשות באזורים האלה מופיעות ראשונות, עם התראה. האזורים מופיעים גם בעמוד שלכם ב-Dira Deals.', city: 'עיר', arAll: 'כל בית שמש', arSome: 'שכונות', arNote: 'בקשות משאר בית שמש עדיין מופיעות, נמוך יותר ברשימה.', save: 'שמירה', saved: 'נשמר',
    ago: { h2: 'לפני שעתיים', h5: 'לפני 5 שעות', d1: 'אתמול', d2: 'לפני יומיים', d4: 'לפני 4 ימים' } }
};
const bw = () => BWT[S.lang === 'he' ? 'he' : 'en'];
const fmtIls = n => '₪' + n.toLocaleString('en-US');
S.bf = 'all'; S.areas = { mode: 'all', hoods: [] };
const SAMPLE_BREQ = [
  { n: 214, deal: 'sale', hoods: [1, 4], r: [4, 5], max: 2800000, must: ['safe_room', 'elevator', 'parking'], move: 'm6', where: 'abroad', mort: 'ok', ago: 'h2', rep: 1, st: 'new',
    note: { en: 'Family of 6, need to be walking distance to shuls. Ground floor or elevator.', he: 'משפחה של 6, צריכים מרחק הליכה מבתי כנסת. קומת קרקע או מעלית.' } },
  { n: 209, deal: 'rent', hoods: [1], r: [3, 4], max: 7500, must: ['balcony'], move: 'm3', where: 'il', mort: null, ago: 'h5', rep: 0, st: 'new' },
  { n: 205, deal: 'sale', hoods: [5, 6], r: [5], max: 3600000, must: ['garden', 'safe_room'], move: 'm12', where: 'abroad', mort: 'cash', ago: 'd2', rep: 3, st: 'sent', sent: 2, sentAgo: 'd2', homes: ['l4', 'l3'] },
  { n: 198, deal: 'sale', hoods: [1], r: [4], max: 2400000, must: ['safe_room'], move: 'm3', where: 'il', mort: 'ok', ago: 'd4', rep: 4, st: 'int', who: { en: 'Dana', he: 'דנה' }, home: 'l2', phone: '054-772-1930' }
];
S.breq = FAKE ? SAMPLE_BREQ : [];
const agoT = iso => { const m = Math.floor((Date.now() - new Date(iso).getTime()) / 6e4), he = S.lang === 'he'; if (m < 60) return he ? 'עכשיו' : 'Just now'; const h = Math.floor(m / 60); if (h < 24) return he ? (h === 1 ? 'לפני שעה' : h === 2 ? 'לפני שעתיים' : `לפני ${h} שעות`) : (h === 1 ? '1 hour ago' : `${h} hours ago`); return ago(iso); };
const MV = ['m3', 'm6', 'm12', 'look'], MO = ['ok', 'no', 'cash', 'ns'];
function mapReq(x) {
  const sent = x.sent || [], sh = sent.find(h => h.choice === 'share');
  return { n: x.id, deal: x.deal, hoods: x.hoods || [], r: [x.rooms_min ?? x.rooms_max, x.rooms_max], max: x.budget_max, must: x.must || [], move: MV[x.move_when], where: x.now_where, mort: x.deal === 'sale' ? MO[x.mortgage] : null,
    agoTxt: agoT(x.created_at), upd: !!(x.updated_at && Date.now() - new Date(x.updated_at).getTime() < 14 * 864e5), rep: x.agents_replied || 0, st: x.buyer ? 'int' : sent.length ? 'sent' : 'new', note: x.note || '', mine: x.in_my_hoods,
    homes: sent.map(h => h.listing_id), sent: sent.length, sentAgoTxt: sent.length ? agoT(sent[sent.length - 1].created_at) : '',
    who: x.buyer ? x.buyer.first_name : '', phone: x.buyer?.phone || '', email: x.buyer?.email || '', home: sh?.listing_id };
}
const tx = v => v == null ? '' : typeof v === 'string' ? v : v[S.lang === 'he' ? 'he' : 'en'];
function mapLead(x) {
  const m = x.mine;
  return { id: x.id, st: m ? (m.status === 'replied' ? 'chosen' : 'offered') : 'new', kind: m?.kind, price: x.price, street: x.street || '', hood: x.hood, rooms: x.rooms, sqm: x.sqm, floor: x.floor, photo: x.photo || '',
    listed: Math.max(0, Math.floor((Date.now() - new Date(x.listed_at).getTime()) / 864e5)), asked: agoT(x.open_at), off: x.contacts || 0, mine: m ? agoT(m.created_at) : '',
    who: x.owner?.first_name || '', phone: x.owner?.whatsapp || x.owner?.phone || '' };
}
async function loadSellers() {
  try { const d = await db.sellerLeads(S.actAs || undefined); if (d) { S.sellPro = !!d.pro; S.sellCount = d.count || 0; S.sell = (d.leads || []).map(mapLead); if (['buyers', 'listings'].includes((location.hash || '#/listings').split('/')[1])) render(); } } catch (e) { console.error(e); }
}
async function loadBuyers() {
  try { loadSellers(); const d = await db.buyerReqs(S.actAs || undefined); if (d) { S.breq = d.map(mapReq); S.breqAt = Date.now(); if (['buyers', 'listings'].includes((location.hash || '#/listings').split('/')[1])) render(); } } catch (e) { console.error(e); }
}
const MUSTN = { en: { safe_room: 'Safe room', elevator: 'Elevator', parking: 'Parking', balcony: 'Balcony', garden: 'Garden' }, he: { safe_room: 'ממ״ד', elevator: 'מעלית', parking: 'חניה', balcony: 'מרפסת', garden: 'גינה' } };
const hoodN = id => pn(S.hoods.find(h => h.id === id));
const bPrice = r => r.deal === 'rent' ? fmtIls(r.max) + bw().perMonth : (r.max >= 1e6 ? '₪' + (r.max / 1e6).toFixed(r.max % 1e5 ? 2 : 1).replace(/0$/, '') + (S.lang === 'he' ? ' מיליון' : 'M') : fmtIls(r.max));
function reqCard(r) {
  const b = bw(), L = S.lang === 'he' ? 'he' : 'en';
  const facts = [b.move[r.move], b.where[r.where], r.mort ? b.mort[r.mort] : ''].filter(Boolean);
  const x = r.home && S.listings.find(l => l.id === r.home), who = typeof r.who === 'string' ? r.who : r.who?.[L], waNum = String(r.phone || '').replace(/\D/g, '').replace(/^0/, '972');
  const foot = r.st === 'int' ? `<div class="bint"><div class="bint-h">${I('<path d="M20 6 9 17l-5-5"/>', 18)}<b>${esc(b.intH(who, x ? addrLine(x) : ''))}</b></div><p>${esc(b.intP)}</p><div class="bint-c"><span class="bph" dir="ltr">${esc(r.phone || r.email || '')}</span><span style="display:flex;gap:8px">${r.phone ? `<a class="btn sm bwa" href="https://wa.me/${waNum}" target="_blank" rel="noopener">${esc(b.wa)}</a><a class="btn ghost sm" href="tel:${esc(String(r.phone).replace(/[^\d+]/g, ''))}">${esc(b.call)}</a>` : ''}${r.email ? `<a class="btn ghost sm" href="mailto:${esc(r.email)}">${esc(S.lang === 'he' ? 'מייל' : 'Email')}</a>` : ''}</span></div></div>`
    : r.st === 'sent' ? `<div class="bfoot"><span class="bsent">${I('<path d="M20 6 9 17l-5-5"/>', 16)}${esc(b.sentL(r.sent, r.sentAgoTxt || b.ago[r.sentAgo]))}</span><div class="bsh">${(r.homes || []).map(hid => { const x = S.listings.find(l => l.id === hid); return x ? `<span class="bsh1"><img src="${esc(x.main_photo_url || '')}" alt=""><span><b class="price">${esc(fmtPrice(x))}</b><small>${esc(addrLine(x))}</small></span></span>` : ''; }).join('')}</div><div class="bfoot row"><span class="help" style="font-size:14px">${esc(b.waiting)}</span>${(r.homes || []).length < 3 ? `<button class="btn ghost sm" data-a="b-send" data-id="${r.n}">${esc(b.more)}</button>` : ''}</div></div>`
    : `<div class="bfoot row"><span class="help" style="font-size:14px">${esc(b.replied(r.rep, 5))}</span><button class="btn pri sm" data-a="b-send" data-id="${r.n}">${esc(b.send)}</button></div>`;
  return `<article class="card breq${r.st === 'new' ? ' isnew' : ''}">
    <div class="bh"><b>${esc(b.buyer(r.n))}</b><span class="spill ${r.deal === 'rent' ? 'brent' : 'bbuy'}">${esc(r.deal === 'rent' ? b.toRent : b.toBuy)}</span>${r.upd ? `<span class="spill upd">${esc(b.updated)}</span>` : r.st === 'new' ? `<span class="spill new">${esc(b.isNew)}</span>` : ''}<span class="bago">${esc(r.agoTxt || b.ago[r.ago])}</span></div>
    <div class="bmain">${[r.r[0] ? `<bdi>${esc(b.rooms(...r.r))}</bdi>` : '', r.max ? `<bdi>${esc(b.upTo(bPrice(r)))}</bdi>` : ''].filter(Boolean).join(' · ') || esc(r.deal === 'rent' ? b.toRent : b.toBuy)}</div>
    <div class="barea">${I('<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', 16)}${esc(r.hoods.length ? r.hoods.map(hoodN).join(', ') : b.areasAll)}</div>
    <div class="bmust">${r.must.map(m => `<span>${esc(MUSTN[L][m] || t().feat?.[m] || m)}</span>`).join('')}</div>
    <ul class="bfacts">${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    ${r.note ? `<p class="bnote">${esc(typeof r.note === 'string' ? r.note : r.note[L])}</p>` : ''}
    ${foot}</article>`;
}

/* ---------- Plan (Pro with an end date) and seller leads. MOCK 31 Dec (Yossi 13:13-13:17): two plans only, Free and Pro.
   Yossi gives Pro from Admin, with or without an end date. Seller leads are Pro. ---------- */
const fmtDay = iso => new Date(iso).toLocaleDateString(S.lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const planEnd = m => isPro(m) && m.plan_until ? m.plan_until : null;
const PRO_LIST = () => S.lang === 'he'
  ? [['לידים של מוכרים', 'בעלי נכסים באזורים שלכם שמבקשים סוכן שיעזור להם למכור.'], ['בקשות של קונים יממה לפני', 'רואים בקשות Dira Match לפני כולם.'], ['יותר חשיפה', 'תג PRO, מקום בשורת הסוכנים בדף הבית, וראשונים ב"מציאת סוכן".'], ['נכסים עשירים יותר', 'כל התמונות וסרטוני הנכסים שלכם ב-Dira Deals.'], ['מאמרים בעמוד שלכם', 'עוזרים לגוגל ול-AI למצוא אתכם.']]
  : [['Seller leads', 'Homeowners in your areas who want an agent to help them sell.'], ['Dira Match 24 hours early', 'See buyer requests before everyone else.'], ['More exposure', 'A PRO badge, a spot in the home page agents row, and first in Find an agent.'], ['Richer listings', 'Every photo and your listing videos on Dira Deals.'], ['Articles on your page', 'Help Google and AI find you.']];
function proBar() {
  // 31 Dec (Yossi): green full-width strip under the header. Pro with an end date: on every page. Pro without one: on Profile only.
  if (S.actAs || !isPro(S.me)) return '';
  const end = planEnd(S.me), he = S.lang === 'he', onProfile = (location.hash || '').startsWith('#/profile');
  if (!end && !onProfile) return '';
  const txt = end ? (he ? `בחינם עד ${fmtDay(end)}` : `Free until ${fmtDay(end)}`) : (he ? 'כל תכונות הפרו פתוחות לכם' : 'Every Pro feature is open to you');
  return `<button class="probar" data-a="plan-sheet"><span class="pro-t">PRO</span><span>${esc(txt)}</span>${I(he ? '<path d="M15 6l-6 6 6 6"/>' : '<path d="M9 6l6 6-6 6"/>', 16)}</button>`;
}
function planCard() {
  // 31 Dec (Yossi): no plain "Pro" next to the badge; the line sits beside it; the whole card opens What's in Pro (chevron).
  const m = S.me || {}, he = S.lang === 'he', pro = isPro(m), end = planEnd(m);
  const chev = I(he ? '<path d="M15 6l-6 6 6 6"/>' : '<path d="M9 6l6 6-6 6"/>', 18);
  if (pro) return ''; // the green strip under the header shows the plan
  if (pro) {
    const line = end ? (he ? `בחינם עד ${fmtDay(end)}` : `Free until ${fmtDay(end)}`) : (he ? 'כל תכונות הפרו פתוחות לכם.' : 'Every Pro feature is open to you.');
    const sub = end ? (he ? 'אחרי זה אפשר להישאר בפרו או לחזור לחינם. נעדכן אתכם לפני.' : "After that you can stay on Pro or go back to Free. We'll remind you before.") : '';
    return `<section class="pgrp"><span class="sec-h">${esc(he ? 'התוכנית שלכם' : 'Your plan')}</span><button class="card plan on plan-row" data-a="plan-sheet" aria-label="${esc(he ? 'מה כלול בפרו' : "What's in Pro")}"><span class="pro-t">PRO</span><span class="plan-tx"><b>${esc(line)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="plan-go">${chev}</span></button></section>`;
  }
  return `<section class="pgrp"><span class="sec-h">${esc(he ? 'התוכנית שלכם' : 'Your plan')}</span><div class="card plan"><div class="plan-h"><b>${esc(he ? 'בחינם' : 'Free')}</b></div><p>${esc(he ? 'הנכסים, העמוד, הפוסטים והסטוריז שלכם, בחינם.' : 'Your listings, page, posts and stories, free.')}</p><button class="plan-l" data-a="plan-sheet">${esc(he ? 'מה כלול בפרו' : 'See what Pro includes')}</button></div></section>`;
}
function planSheet() {
  const he = S.lang === 'he', end = planEnd(S.me);
  sheet(`<div class="prosh"><h2>${esc(he ? 'מה כלול בפרו' : "What's in Pro")}</h2>${end ? `<p class="prosh-s">${esc(he ? `פתוח לכם בחינם עד ${fmtDay(end)}.` : `Open to you free until ${fmtDay(end)}.`)}</p>` : ''}<ul class="prolist">${PRO_LIST().map(([a, b]) => `<li>${I('<path d="M20 6 9 17l-5-5"/>', 18)}<span><b>${esc(a)}</b><small>${esc(b)}</small></span></li>`).join('')}</ul></div>`);
}
const SAMPLE_SELL = [
  { id: 's1', st: 'new', deal: 'sale', type: 'flat', rooms: 4, sqm: 105, floor: 2, street: 'Nahal Dolev', hood: 1, price: 2350000, photo: 'mockimg/p1.jpg', listed: 12, asked: { en: '2 hours ago', he: 'לפני שעתיים' }, off: 1 },
  { id: 's2', st: 'offered', kind: 'buyer', deal: 'sale', type: 'cottage', rooms: 6, sqm: 190, floor: null, street: 'Nahal Lachish', hood: 4, price: 3950000, photo: 'mockimg/p4.jpg', listed: 30, asked: { en: 'Yesterday', he: 'אתמול' }, off: 3, mine: { en: '1 hour ago', he: 'לפני שעה' } },
  { id: 's3', st: 'chosen', deal: 'sale', type: 'flat', rooms: 3, sqm: 78, floor: 1, street: 'Nahal Sorek', hood: 1, price: 1890000, photo: 'mockimg/p7.jpg', listed: 21, asked: { en: '3 days ago', he: 'לפני 3 ימים' }, off: 2, who: { en: 'Sarah', he: 'שרה' }, phone: '052-555-0134' }
];
S.sell = FAKE ? SAMPLE_SELL : []; S.lt = 'b';
const SW = () => S.lang === 'he' ? {
  buyers: 'קונים', sellers: 'מוכרים', byOwner: 'פתוחים לסוכנים', listed: n => `באתר ${n} ימים`, asked: a => a, offered: (n, m) => `${n} מתוך ${m} סוכנים פנו`, offer: 'יצירת קשר',
  mine: a => `פניתם ${a}`, waitOwner: 'בעלי הנכס יחליטו אם לענות.', chosenH: nm => `${nm} ענתה לכם`, chosenP: 'עכשיו יש לכם את הפרטים אחד של השני. כדאי ליצור קשר היום.',
  emH: 'עוד אין בעלי נכסים שפתוחים לסוכנים', emP: 'כשבעל נכס באזורים שלכם יסמן שהוא פתוח לשמוע מסוכנים, זה יופיע כאן ונשלח לכם מייל.',
  lockH: 'לידים של מוכרים הם חלק מפרו', lockP: 'בעלי נכסים שמוכרים לבד באזורים שלכם ופתוחים לשמוע מסוכנים. יש לכם קונה, או שאתם יכולים לעזור? פונים אליהם, והם מחליטים אם לענות.', lockN: n => n === 1 ? 'בעל נכס אחד באזורים שלכם פתוח לסוכנים.' : `${n} בעלי נכסים באזורים שלכם פתוחים לסוכנים.`, lockL: 'מה כלול בפרו',
  oH: 'יצירת קשר עם בעלי הנכס', oWhy: 'למה אתם פונים?', oBuyer: 'יש לי קונה לנכס הזה', oHelp2: 'אני יכול/ה לעזור למכור', oNote: 'הודעה קצרה', oPh: 'לדוגמה: יש לי משפחה שמחפשת בדיוק 4 חדרים באזור, ואשמח להראות להם את הנכס.', oHelp: 'בעלי הנכס רואים את השם, התמונה, המשרד וההודעה שלכם. אם יענו לכם, תקבלו את מספר הטלפון שלהם.', oGo: 'שליחה', oSent: 'נשלח. נעדכן אתכם אם בעלי הנכס יענו.', kBuyer: 'יש לי קונה', kHelp: 'אני יכול/ה לעזור למכור',
  newCard: (n, h) => n === 1 ? `בעל נכס ב${h} פתוח לסוכנים` : `${n} בעלי נכסים חדשים פתוחים לסוכנים`
} : {
  buyers: 'Buyers', sellers: 'Sellers', byOwner: 'Open to agents', listed: n => `Listed ${n} days ago`, asked: a => a, offered: (n, m) => `${n} of ${m} agents got in touch`, offer: 'Get in touch',
  mine: a => `You got in touch ${a.toLowerCase()}`, waitOwner: 'The owner decides whether to reply.', chosenH: nm => `${nm} replied to you`, chosenP: "You now have each other's details. Reach out today.",
  emH: 'No homeowners open to agents yet', emP: 'When a homeowner in your areas says they are open to hearing from agents, it shows up here and we email you.',
  lockH: 'Seller leads are part of Pro', lockP: 'Homeowners selling on their own in your areas who are open to hearing from agents. Have a buyer, or can you help? Get in touch, and they decide whether to reply.', lockN: n => n === 1 ? '1 homeowner in your areas is open to agents.' : `${n} homeowners in your areas are open to agents.`, lockL: 'See what Pro includes',
  oH: 'Get in touch with the owner', oWhy: 'Why are you getting in touch?', oBuyer: 'I have a buyer for this home', oHelp2: 'I can help you sell', oNote: 'A short note', oPh: 'e.g. I have a family looking for exactly 4 rooms in this area and would like to show them your home.', oHelp: 'The owner sees your name, photo, office and note. If they reply, you get their phone number.', oGo: 'Send', oSent: "Sent. We'll tell you if the owner replies.", kBuyer: 'I have a buyer', kHelp: 'I can help sell',
  newCard: (n, h) => n === 1 ? `Homeowner in ${h} open to agents` : `${n} new homeowners open to agents`
};
function sellCard(r) {
  const b = SW(), L = S.lang === 'he' ? 'he' : 'en', w = t();
  const meta = [r.rooms ? (S.lang === 'he' ? `${r.rooms} חדרים` : `${r.rooms} rooms`) : '', r.sqm ? `${r.sqm} m²` : '', r.floor != null ? (S.lang === 'he' ? `קומה ${r.floor}` : `Floor ${r.floor}`) : ''].filter(Boolean).join(' · ');
  const waNum = String(r.phone || '').replace(/\D/g, '').replace(/^0/, '972');
  const foot = r.st === 'chosen' ? `<div class="bint"><div class="bint-h">${I('<path d="M20 6 9 17l-5-5"/>', 18)}<b>${esc(b.chosenH(tx(r.who)))}</b></div><p>${esc(b.chosenP)}</p><div class="bint-c"><span class="bph" dir="ltr">${esc(r.phone)}</span><span style="display:flex;gap:8px"><a class="btn sm bwa" href="https://wa.me/${waNum}" target="_blank" rel="noopener">${esc(bw().wa)}</a><a class="btn ghost sm" href="tel:${esc(String(r.phone).replace(/[^\d+]/g, ''))}">${esc(bw().call)}</a></span></div></div>`
    : r.st === 'offered' ? `<div class="bfoot"><span class="bsent">${I('<path d="M20 6 9 17l-5-5"/>', 16)}${esc(b.mine(tx(r.mine)))} · ${esc(r.kind === 'help' ? b.kHelp : b.kBuyer)}</span><span class="help" style="font-size:14px">${esc(b.waitOwner)}</span></div>`
    : `<div class="bfoot row"><span class="help" style="font-size:14px">${esc(b.offered(r.off, 5))}</span><button class="btn pri sm" data-a="s-offer" data-id="${r.id}">${esc(b.offer)}</button></div>`;
  return `<article class="card breq scard${r.st === 'new' ? ' isnew' : ''}">
    <div class="bh"><span class="spill sown">${esc(b.byOwner)}</span>${r.st === 'new' ? `<span class="spill new">${esc(bw().isNew)}</span>` : ''}<span class="bago">${esc(b.asked(tx(r.asked)))}</span></div>
    <div class="shome"><img src="${esc(r.photo)}" alt=""><span><b class="price" dir="ltr">${esc(fmtIls(r.price))}</b><span class="saddr">${esc(r.street)}, ${esc(hoodN(r.hood) || '')}</span><span class="smeta">${esc(meta)}</span><span class="smeta">${esc(b.listed(r.listed))}</span></span></div>
    ${foot}</article>`;
}
function sellOfferSheet(id) {
  const b = SW(), r = S.sell.find(x => x.id === id); if (!r) return;
  sheet(`<h2 style="font-size:20px;font-weight:600;margin:2px 2px 8px;color:var(--ink)">${esc(b.oH)}</h2><div class="shome" style="margin:0 2px 10px"><img src="${esc(r.photo)}" alt=""><span><b class="price" dir="ltr">${esc(fmtIls(r.price))}</b><span class="saddr">${esc(r.street)}, ${esc(hoodN(r.hood) || '')}</span></span></div>
  <span class="sec-h" style="margin:2px 2px 0">${esc(b.oWhy)}</span><div class="propt" style="margin:6px 0 12px">${[['buyer', b.oBuyer], ['help', b.oHelp2]].map(([v, l], i) => `<label class="radio"><input type="radio" name="skind" value="${v}" ${i ? '' : 'checked'}><span><b>${esc(l)}</b></span></label>`).join('')}</div>
  <label class="fl"><span class="sec-h">${esc(b.oNote)}</span><textarea class="inp" id="snote" rows="3" maxlength="300" placeholder="${esc(b.oPh)}" style="width:100%;padding:10px 12px;font:inherit;font-size:16px;border-radius:10px;border:1px solid var(--line);margin-top:6px;resize:none"></textarea></label>
  <button class="btn pri big full" style="margin-top:10px" data-a="s-go" data-id="${r.id}">${esc(b.oGo)}</button><p class="help center" style="font-size:14px;margin:4px 8px">${esc(b.oHelp)}</p>`);
}
function vSellers() {
  const b = SW(), R = S.sell || [];
  if (!isPro(S.me)) return `<div class="card slock"><span class="slock-i">${IC.lock}</span><b>${esc(b.lockH)} <span class="pro-t">PRO</span></b><p>${esc(b.lockP)}</p>${(S.sellCount || R.length) ? `<p class="slock-n">${esc(b.lockN(S.sellCount || R.length))}</p>` : ''}<button class="plan-l" data-a="plan-sheet">${esc(b.lockL)}</button></div>`;
  return R.length ? `<div class="breqs">${R.map(sellCard).join('')}</div>` : `<div class="bempty"><span class="dmk"></span><h2>${esc(b.emH)}</h2><p class="help">${esc(b.emP)}</p></div>`;
}
function vBuyers() {
  const b = bw(), R = S.breq, f = S.bf;
  const n = k => R.filter(r => r.st === k).length;
  const fx = S.bForId ? S.listings.find(l => l.id === S.bForId) : null, he0 = S.lang === 'he';
  const L = fx ? bFor(fx) : R.filter(r => f === 'all' || r.st === f);
  const chip = (k, l) => `<button class="chip" aria-pressed="${f === k}" data-a="b-f" data-v="${k}">${esc(l)}</button>`;
  const ar = S.areas.mode === 'all' ? b.areasAll : S.areas.hoods.map(hoodN).join(', ');
  const sw = SW(), nS = (S.sell || []).filter(r => r.st === 'new').length, nB = n('new');
  const lt = `<div class="ltabs" role="tablist"><button role="tab" aria-selected="${S.lt !== 's'}" data-a="l-tab" data-v="b">${esc(sw.buyers)}${nB ? `<i>${nB}</i>` : ''}</button><button role="tab" aria-selected="${S.lt === 's'}" data-a="l-tab" data-v="s">${esc(sw.sellers)}${nS && isPro(S.me) ? `<i>${nS}</i>` : ''}</button></div>`;
  const desc = t2 => `<p class="ldesc">${esc(t2)}</p>`;
  if (S.lt === 's') return header() + `<main><div class="ptitle"><h1>${esc(b.h)}</h1></div>${lt}${desc(he0 ? 'בעלי נכסים באזורים שלכם שפתוחים לסוכן. פנו אליהם כדי לעזור להם למכור.' : 'Homeowners in your areas who are open to an agent. Get in touch to help them sell.')}${vSellers()}</main>` + nav(3);
  return header() + `<main><div class="ptitle"><h1>${esc(b.h)}</h1></div>${lt}${desc(he0 ? 'קונים באזורים שלכם שמחפשים נכס. שלחו להם נכסים שלכם שמתאימים.' : 'Buyers in your areas looking for a home. Send them your listings that match.')}
  ${fx ? `<div class="bforbar"><span>${esc(he0 ? 'קונים שמחפשים נכס כמו ' : 'Buyers looking for a home like ')}<bdi>${esc(addrLine(fx))}</bdi></span><button data-a="b-for-x">${esc(he0 ? 'הצגת כולם' : 'Show all')}</button></div>` : ''}
  ${R.length && !fx ? `<div class="chips scroll">${chip('all', b.all + ' ' + R.length)}${chip('new', b.fNew + ' ' + n('new'))}${chip('sent', b.fSent + ' ' + n('sent'))}${chip('int', b.fInt + ' ' + n('int'))}</div>` : ''}
  ${R.length ? `<div class="breqs">${L.length ? L.map(reqCard).join('') : `<p class="help" style="text-align:center;padding:16px 0">${esc(b.empty)}</p>`}</div>` : `<div class="bempty"><span class="dmk"></span><h2>${esc(b.emH)}</h2></div>`}</main>` + nav(3);
}
// A home fits a buyer search when the deal matches, it is in one of their neighbourhoods, its rooms are in their range
// and its price is at most 10% over their budget. Same rule as private.home_fits in the database (agent_send_homes checks it).
function bFit(x, r) {
  const b = bw(), okD = x.deal === r.deal,
    okA = !r.hoods.length || x.neighborhood_id == null || r.hoods.includes(x.neighborhood_id),
    okR = x.rooms == null || ((!r.r[0] || x.rooms >= r.r[0]) && (!r.r[1] || x.rooms <= r.r[1])),
    okP = !r.max || x.price_hidden || x.price == null || x.price <= r.max * 1.1;
  const ok = okD && okA && okR && okP;
  return { ok, score: ok ? 1 : 0, txt: ok ? b.fits + ': ' + [b.fArea, b.fRooms, b.fPrice].join(', ') : '' };
}
// Buyers whose Dira Match search fits this listing and who haven't been sent it yet (Yossi 31 Dec 22:11).
const bFor = x => x && x.status === 'active' && !x.is_draft ? (S.breq || []).filter(r => r.st !== 'int' && !(r.homes || []).includes(x.id) && bFit(x, r).ok) : [];
function bSendSheet(id) {
  const b = bw(), r = S.breq.find(q => q.n === +id); S.bpick = S.bpick?.id === r.n ? S.bpick : { id: r.n, sel: [] };
  const all = S.listings.filter(l => !l.is_draft && l.status === 'active' && l.publish !== false && !l.hidden_by_admin && !(r.homes || []).includes(l.id)).map(x => ({ x, f: bFit(x, r) }));
  const live = all.filter(q => q.f.ok), others = all.length - live.length;
  const sel = S.bpick.sel;
  sheet(`<h2 style="font-size:20px;font-weight:600;margin:2px 2px 2px;color:var(--ink)">${esc(b.sH(r.n))}</h2>
  <p class="help" style="margin:0 2px 10px">${esc([r.r[0] && b.rooms(...r.r), r.max && b.upTo(bPrice(r)), r.hoods.length ? r.hoods.map(hoodN).join(', ') : b.areasAll].filter(Boolean).join(' · '))}</p>
  <h3 class="sec-h" style="margin:4px 2px">${esc(b.pick)}</h3>
  <div class="bpicks">${live.map(({ x, f }) => `<button class="bpick" aria-pressed="${sel.includes(x.id)}" data-a="b-pick" data-id="${x.id}"><img src="${esc(x.main_photo_url || x.photos?.[0] || '')}" alt=""><span class="bd"><b class="price">${esc(fmtPrice(x))}</b><span>${esc(addrLine(x))}</span><span class="m">${esc(metaLine(x))}</span><span class="fit">${esc(f.txt)}</span></span><span class="ck">${I('<path d="M20 6 9 17l-5-5"/>', 16)}</span></button>`).join('')}
  ${live.length ? '' : `<p class="help" style="margin:2px 2px 6px">${esc(b.noFit)}</p>`}${others ? `<p class="help" style="margin:2px 2px 6px;font-size:14px">${esc(b.otherN(others))}</p>` : ''}
  <div class="bpick off">${I('<path d="M12 5v14M5 12h14"/>', 20)}<span class="bd"><b style="font-size:15px">${esc(b.offH)}</b></span><span class="spill" style="background:#EEF3FF;color:#1A66FF">${esc(b.soon)}</span></div></div>
  <label class="fl" style="margin-top:10px"><span class="sec-h">${esc(b.note)}</span><textarea class="inp" id="bnote" rows="2" maxlength="200" placeholder="${esc(b.notePh)}" style="width:100%;padding:10px 12px;font:inherit;font-size:16px;border-radius:10px;border:1px solid var(--line);margin-top:6px;resize:none"></textarea></label>
  <button class="btn pri big full" style="margin-top:8px" data-a="b-go" ${sel.length ? '' : 'disabled'}>${esc(sel.length ? b.sendN(sel.length) : b.sendPick)}</button>
  <p class="help center" style="font-size:14px;margin:2px 8px 4px">${esc(b.sendHelp)}</p>`);
}
function vAreas() {
  const b = bw(), A = S.areas, hs = S.hoods.filter(h => h.city_id === 1);
  return backHeader(b.arH, '#/profile') + `<main><div class="ptitle"><p>${esc(b.arP)}</p></div>
  <section class="card" style="padding:16px;display:flex;flex-direction:column;gap:14px">
  <div><span class="sec-h">${esc(b.city)}</span><div class="inp" style="margin-top:6px;display:flex;align-items:center;min-height:48px;padding:0 12px;border:1px solid var(--line);border-radius:10px;font-size:16px;color:var(--ink)">${esc(pn(S.cities[0]))}</div></div>
  <div class="seg" style="grid-template-columns:1fr 1fr"><button aria-pressed="${A.mode === 'all'}" data-a="ar-mode" data-v="all">${esc(b.arAll)}</button><button aria-pressed="${A.mode === 'some'}" data-a="ar-mode" data-v="some">${esc(b.arSome)}</button></div>
  ${A.mode === 'some' ? `<div class="chips">${hs.map(h => `<button class="chip" aria-pressed="${A.hoods.includes(h.id)}" data-a="ar-hood" data-id="${h.id}">${esc(pn(h))}</button>`).join('')}</div><p class="help" style="font-size:14px">${esc(b.arNote)}</p>` : ''}
  </section><button class="btn pri big full" data-a="ar-save" style="margin-top:4px">${esc(b.save)}</button></main>`;
}

/* ---------- Articles (Pro, built 28 Dec): notes to draft, bring one in, write it yourself, publish and share ---------- */
const artW = () => S.lang === 'he' ? {
  h: 'מאמרים', why: 'כל מאמר הוא עוד עמוד עם השם שלכם. ככל שתפרסמו יותר, יהיה לגוגל ולעוזרי AI קל יותר למצוא אתכם ולהציע אתכם לקונים.', write: 'כתיבת מאמר', pub: 'פורסם', draft: 'טיוטה', views: n => `${n} צפיות`,
  emptyT: 'כתבו מאמרים לעמוד שלכם', emptyP: 'מדריכי שכונות, מחירי שוק, טיפים לעולים. אתם נותנים את הנקודות, ה-AI כותב טיוטה.',
  proT: 'מאמרים הם חלק מפרו', proP: 'סוכנים מייסדים מקבלים פרו בחינם בשלושת החודשים הראשונים אחרי ההשקה.',
  newH: 'מאמר חדש', topic: 'נושא', topicHint: 'ה-AI כותב את הכותרת, ואפשר תמיד לשנות אותה.', topicPh: 'לדוגמה: קונים בנופי השמש', ideasL: 'רעיונות', ideas: ['מדריך שכונה', 'מחירי שוק', 'טיפים לעולים', 'שכירות עם ילדים'],
  notes: 'מה אתם רוצים להגיד?', notesHint: 'נקודות גולמיות זה בסדר: מחירים, רחובות, בתי ספר, מה קונים שואלים אתכם. אפשר ללחוץ על המיקרופון במקלדת ולדבר במקום להקליד.', notesPh: 'הנקודות שלכם',
  aiLine: 'ה-AI כותב טיוטה מלאה מהנקודות שלכם (כותרת, פתיחה, כותרות משנה ושאלות נפוצות) ובוחר תמונת שער מהנכסים שלכם. אפשר לשנות הכול לפני שזה עולה.', go: 'כתבו לי טיוטה', self: 'או כתבו בעצמכם', writing: 'כותבים את הטיוטה…', needNotes: 'כתבו נושא או כמה נקודות קודם.',
  impT: 'כבר כתבתם מאמר?', impP: 'הדביקו אותו או העלו קובץ Word או PDF.', impH: 'הבאת מאמר שכבר כתבתם', impPaste: 'הדביקו כאן את הטקסט', impPh: 'למשל מאמר שפרסמתם בלינקדאין או בפייסבוק', impFile: 'העלאת קובץ Word או PDF', impNote: 'קישורים מלינקדאין ופייסבוק לא נפתחים אצלנו, אז העתיקו את הטקסט והדביקו כאן.', impAi: 'ה-AI מסדר כותרת, כותרות משנה ותקציר, בלי לשנות את מה שכתבתם.', impGo: 'הבאת המאמר', impRead: 'קוראים את הקובץ…', impBad: 'לא הצלחנו לקרוא את הקובץ. נסו להעתיק את הטקסט ולהדביק.', impShort: 'הדביקו את המאמר קודם.',
  edH: 'עריכת מאמר', newEd: 'כתיבת מאמר', aiDone: 'ה-AI כתב את הטיוטה מהנקודות שלכם. קראו אותה ותעשו אותה שלכם.', impDone: 'הבאנו את המאמר שלכם. בדקו אותו לפני הפרסום.', cover: 'החלפת תמונה', addCover: 'הוספת תמונת שער', coverReq: 'חובה', fromL: 'מהנכסים שלי', upPh: 'העלאה', coverH: 'תמונה מהנכסים שלכם', noPhotos: 'עוד אין תמונות בנכסים שלכם.',
  titlePh: 'כותרת', sugT: 'הצעה', titlesH: 'כותרות מוצעות', sum: 'תקציר קצר', sumHint: 'מופיע בגוגל ומתחת לכותרת.', startPh: 'התחילו לכתוב כאן…', subH: 'כותרת משנה', listB: 'רשימה', aiMenu: 'בקשו מה-AI', aiBusy: 'ה-AI עובד…', aiErr: 'ה-AI לא זמין כרגע. נסו שוב בעוד דקה.',
  aiAll: [['title', 'הצעת כותרת'], ['subheadings', 'הוספת כותרות משנה'], ['fix', 'תיקון איות ודקדוק'], ['shorter', 'לקצר'], ['faq', 'להוסיף שאלות נפוצות'], ['translate', 'לתרגם לאנגלית']],
  save: 'שמירת טיוטה', saveCh: 'שמירת שינויים', publish: 'פרסום', unpub: 'העברה לטיוטות', saved: 'נשמר', del: 'מחיקת המאמר', delQ: 'למחוק את המאמר?', delP: 'הוא יירד מהעמוד שלכם ולא יהיה אפשר לשחזר אותו.', delYes: 'מחיקה', cancel: 'ביטול',
  ready: 'לפני הפרסום', chk: ['כותרת', 'תמונת שער', 'תקציר קצר', 'לפחות 150 מילים'], onPage: 'כך זה ייראה בעמוד שלכם', min: n => `${n} דק׳ קריאה`, missing: 'חסר: ',
  liveT: 'המאמר עלה לאוויר', liveP: 'הוא נמצא בעמוד שלכם ב-Dira Deals. שתפו אותו כדי שיותר אנשים יקראו.', shLi: 'לינקדאין', shFb: 'פייסבוק', shWa: 'וואטסאפ', shIg: 'פוסט לאינסטגרם', shCopy: 'העתקת קישור', copied: 'הקישור הועתק', view: 'צפייה במאמר',
  prevNote: 'Dira Deals עוד לא עלה לאוויר, אז רק מי שיש לו את הקישור יכול לראות את המאמר.',
} : {
  h: 'Articles', why: 'Every article is another page with your name on it. The more you publish, the easier it is for Google and AI assistants to find you and suggest you to buyers.', write: 'Write an article', pub: 'Published', draft: 'Draft', views: n => `${n} views`,
  emptyT: 'Write articles for your page', emptyP: 'Neighbourhood guides, market prices, tips for olim. You give the points, AI writes the draft.',
  proT: 'Articles are part of Pro', proP: 'Founding agents get Pro free for the first 3 months after launch.',
  newH: 'New article', topic: 'Topic', topicHint: 'AI writes the title. You can always change it.', topicPh: 'e.g. Buying in Nofei HaShemesh', ideasL: 'Ideas', ideas: ['A neighbourhood guide', 'Market prices', 'Tips for olim', 'Renting with kids'],
  notes: 'What do you want to say?', notesHint: 'Rough points are fine: prices, streets, schools, what buyers ask you. Tap the mic on your keyboard to talk instead of typing.', notesPh: 'Your points',
  aiLine: 'AI writes a full draft from your points (title, intro, subheadings and a short FAQ) and picks a cover photo from your listings. You can change anything before it goes live.', go: 'Write my draft', self: 'Or write it yourself', writing: 'Writing your draft…', needNotes: 'Add a topic or a few points first.',
  impT: 'Already wrote one?', impP: 'Paste it in, or upload a Word or PDF file.', impH: 'Bring in an article', impPaste: 'Paste the text here', impPh: 'For example, an article you posted on LinkedIn or Facebook', impFile: 'Upload a Word or PDF file', impNote: "Links from LinkedIn and Facebook can't be opened from here, so copy the text and paste it in.", impAi: 'AI adds a title, subheadings and a summary, without changing what you wrote.', impGo: 'Bring it in', impRead: 'Reading the file…', impBad: "We couldn't read that file. Try copying the text and pasting it in.", impShort: 'Paste the article first.',
  edH: 'Edit article', newEd: 'Write an article', aiDone: 'AI wrote this draft from your points. Read it through and make it yours.', impDone: 'We brought in your article. Check it before you publish.', cover: 'Change photo', addCover: 'Add a cover photo', coverReq: 'Required', fromL: 'From my listings', upPh: 'Upload', coverH: 'A photo from your listings', noPhotos: 'Your listings have no photos yet.',
  titlePh: 'Title', sugT: 'Suggest', titlesH: 'Suggested titles', sum: 'Short summary', sumHint: 'Shows on Google and under the title.', startPh: 'Start writing here…', subH: 'Subheading', listB: 'List', aiMenu: 'Ask AI', aiBusy: 'AI is working…', aiErr: "AI isn't available right now. Try again in a minute.",
  aiAll: [['title', 'Suggest a title'], ['subheadings', 'Add subheadings'], ['fix', 'Fix spelling and grammar'], ['shorter', 'Make it shorter'], ['faq', 'Add a FAQ'], ['translate', 'Translate to Hebrew']],
  save: 'Save draft', saveCh: 'Save changes', publish: 'Publish', unpub: 'Move to drafts', saved: 'Saved', del: 'Delete article', delQ: 'Delete this article?', delP: "It comes off your page and can't be brought back.", delYes: 'Delete', cancel: 'Cancel',
  ready: 'Before you publish', chk: ['A title', 'A cover photo', 'A short summary', 'At least 150 words'], onPage: 'How it shows on your page', min: n => `${n} min read`, missing: 'Missing: ',
  liveT: 'Your article is live', liveP: "It's on your Dira Deals page. Share it so more people read it.", shLi: 'LinkedIn', shFb: 'Facebook', shWa: 'WhatsApp', shIg: 'Instagram post', shCopy: 'Copy link', copied: 'Link copied', view: 'View article',
  prevNote: "Dira Deals isn't public yet, so only people with the link can see your article.",
};
const artText = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
const artWords = h => artText(h).split(/\s+/).filter(Boolean).length;
const artMin = h => Math.max(1, Math.round(artWords(h) / 200));
const artSlugOf = t_ => String(t_ || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').slice(0, 8).join('-').slice(0, 60);
const artUrl = x => `${CFG.site}/${x.lang || S.lang}/agent/${S.me?.slug || ''}/${x.slug}`;
const artDate = iso => iso ? new Date(iso).toLocaleDateString(S.lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short' }) : '';
const isHe = s_ => /[\u0590-\u05FF]/.test(s_ || '');
// Only simple article markup survives: headings, paragraphs, lists, bold and italics.
function artClean(html) {
  const tpl = document.createElement('template'); tpl.innerHTML = String(html || '');
  const OK = { P: 'p', H2: 'h2', H3: 'h3', UL: 'ul', OL: 'ol', LI: 'li', B: 'b', STRONG: 'b', I: 'i', EM: 'i', BR: 'br', BLOCKQUOTE: 'blockquote', H1: 'h2', H4: 'h3', DIV: 'p' };
  const walk = (n) => { let out = ''; n.childNodes.forEach(c => { if (c.nodeType === 3) { out += c.textContent.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); return; } if (c.nodeType !== 1) return; const t_ = OK[c.tagName]; const inner = walk(c); if (!t_) { out += inner; return; } if (t_ === 'br') { out += '<br>'; return; } if (!inner.trim() && t_ !== 'li') return; out += `<${t_}>${inner}</${t_}>`; }); return out; };
  let h = walk(tpl.content).replace(/<p>\s*<\/p>/g, '');
  if (h && !/^\s*<(p|h2|h3|ul|ol|blockquote)/.test(h)) h = h.split(/(?:<br>\s*){2,}/).map(x => `<p>${x}</p>`).join('');
  return h.slice(0, 55000);
}
const textToHtml = txt => String(txt || '').trim().split(/\n\s*\n/).map(p => `<p>${p.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])).replace(/\n/g, '<br>')}</p>`).join('');
function artPhotos() { const seen = new Set(), out = []; (S.listings || []).filter(l => !l.is_draft).forEach(l => (l.photos || []).slice(0, 4).forEach(u => { if (u && !seen.has(u)) { seen.add(u); out.push({ u, hood: hoodName(l) }); } })); return out; }
function artCoverPick(text) { const P = artPhotos(), tx = (text || '').toLowerCase(); return (P.find(p => p.hood && tx.includes(p.hood.toLowerCase())) || P[0])?.u || null; }
const artTodo = A => { const w = artW(); return [[!!A.title.trim(), w.chk[0]], [!!A.cover, w.chk[1]], [!!A.summary.trim(), w.chk[2]], [artWords(A.body) >= 150, w.chk[3]]]; };

function vArticles() {
  const a = artW(), he = S.lang === 'he', go = `<span class="pgo">${he ? '‹' : '›'}</span>`, L = S.arts || [];
  const row = x => `<a class="mi prow arow" href="#/aedit/${x.id}">${x.cover_url ? `<img class="arthumb" src="${esc(x.cover_url)}" alt="">` : `<span class="arthumb artnoimg">${I('<path d="M5 4h10l4 4v12H5z"/>', 20)}</span>`}<span class="arow-t"><b dir="auto">${esc(x.title || (he ? 'ללא כותרת' : 'Untitled'))}</b><small>${x.status === 'published' ? `${esc(a.pub)} · ${esc(artDate(x.published_at))} · ${esc(a.views(x.views || 0))}` : `<span class="adraft">${esc(a.draft)}</span>`}</small></span>${go}</a>`;
  if (!isPro(S.me)) return backHeader(a.h, '#/profile') + `<main class="artm"><div class="artcall">${IC.ai}<span>${esc(a.why)}</span></div><div class="card artempty"><span class="artempty-i">${I('<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8 13h8M8 17h5"/>', 26)}</span><b>${esc(a.proT)} <span class="pro-t">PRO</span></b><p>${esc(a.proP)}</p></div></main>`;
  return backHeader(a.h, '#/profile') + `<main class="artm">
  <div class="artcall">${IC.ai}<span>${esc(a.why)}</span></div>
  ${L.length ? `<button class="btn pri full" data-a="art-new">${IC.plus}${esc(a.write)}</button><div class="card plist">${L.map(row).join('')}</div>`
    : `<div class="card artempty"><span class="artempty-i">${I('<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8 13h8M8 17h5"/>', 26)}</span><b>${esc(a.emptyT)}</b><p>${esc(a.emptyP)}</p><button class="btn pri" data-a="art-new">${IC.plus}${esc(a.write)}</button></div>`}
  </main>`;
}
function vANew() {
  const a = artW(), he = S.lang === 'he', N = S.an ||= { topic: '', notes: '' };
  return backHeader(a.newH, '#/articles') + `<main class="artm" style="padding-bottom:150px">
  <section class="fcard"><label class="fl"><span class="artlab">${esc(a.topic)}</span><input class="inp" data-art="topic" value="${esc(N.topic)}" placeholder="${esc(a.topicPh)}" maxlength="200" dir="auto"><small class="arthint">${esc(a.topicHint)}</small></label>
  <div class="artideas"><span class="artideas-l">${esc(a.ideasL)}</span>${a.ideas.map(x => `<button class="chip" data-a="art-idea" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <label class="fl"><span class="artlab">${esc(a.notes)}</span><small class="arthint" style="margin:-2px 0 10px">${esc(a.notesHint)}</small><div class="aibox"><textarea class="inp artnotes" data-art="notes" rows="7" placeholder="${esc(a.notesPh)}" maxlength="6000" dir="auto">${esc(N.notes)}</textarea><span class="artmic">${IC.mic}</span></div></label>
  </section>
  <p class="artai">${IC.ai}<span>${esc(a.aiLine)}</span></p>
  <button class="artself" data-a="art-self">${esc(a.self)}</button>
  <button class="artimp" data-a="art-imp"><span class="artimp-i">${I('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>', 22)}</span><span class="artimp-t"><b>${esc(a.impT)}</b><small>${esc(a.impP)}</small></span><span class="pgo">${he ? '‹' : '›'}</span></button>
  </main><div class="bottombar"><div class="in"><button class="btn pri big full" data-a="art-draft" ${S.artBusy ? 'disabled' : ''}>${S.artBusy === 'draft' ? `<span class="spin sm"></span>${esc(a.writing)}` : `${IC.ai}${esc(a.go)}`}</button></div></div>`;
}
const artBar = a => `<div class="arttools"><button class="atb" data-a="art-h2"><b>H</b>${esc(a.subH)}</button><button class="atb" data-a="art-ul">${I('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', 16)}${esc(a.listB)}</button><button class="aipill" data-a="art-ai" ${S.artBusy ? 'disabled' : ''}>${S.artBusy && S.artBusy !== 'draft' ? '<span class="spin sm"></span>' : IC.ai}${esc(S.artBusy && S.artBusy !== 'draft' ? a.aiBusy : a.aiMenu)}</button></div>`;
function vAEdit(id) {
  const a = artW(), he = S.lang === 'he';
  if (id !== 'd') { const x = (S.arts || []).find(y => y.id === id); if (!x) { setTimeout(() => go('#/articles')); return ''; } if (!S.ad || S.ad.id !== id) S.ad = { id, title: x.title, summary: x.summary, body: x.body_html, cover: x.cover_url, lang: x.lang, status: x.status, slug: x.slug }; }
  else if (!S.ad) { setTimeout(() => go('#/articles')); return ''; }
  const A = S.ad, todo = artTodo(A), ok = todo.every(x => x[0]), pub = A.status === 'published', adir = (A.lang || S.lang) === 'he' ? 'rtl' : 'ltr';
  const cover = A.cover ? `<div class="artcover"><img src="${esc(A.cover)}" alt=""><button class="btn ghost sm" data-a="art-cover">${IC.img}${esc(a.cover)}</button></div>`
    : `<div class="artcover artcover-e"><span class="artce-i">${IC.img}</span><span class="artce-t"><b>${esc(a.addCover)}</b><small>${esc(a.coverReq)}</small></span><div class="artce-b"><label class="btn ghost sm">${I('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v3h16v-3"/>', 18)}${esc(a.upPh)}<input type="file" accept="image/*" data-art="cover-file" hidden></label><button class="btn ghost sm" data-a="art-fromL">${IC.home}${esc(a.fromL)}</button></div></div>`;
  const prev = `<div class="artprev">${A.cover ? `<img src="${esc(A.cover)}" alt="">` : ''}<div><b dir="auto">${esc(A.title || a.titlePh)}</b><small>${esc(a.min(artMin(A.body)))}</small></div></div>`;
  const notice = A.fresh ? `<div class="aidone"><span class="aidone-i">${IC.check}</span><div class="aidone-b"><b>${esc(A.fresh === 'import' ? a.impDone : a.aiDone)}</b></div></div>` : '';
  const btnA = pub ? `<button class="btn ghost" data-a="art-unpub">${esc(a.unpub)}</button><button class="btn pri" data-a="art-save">${esc(a.saveCh)}</button>` : `<button class="btn ghost" data-a="art-save">${esc(a.save)}</button><button class="btn pri" data-a="art-pub" ${ok ? '' : 'aria-disabled="true"'}>${esc(a.publish)}</button>`;
  return backHeader(id === 'd' || !A.title ? a.newEd : a.edH, '#/articles') + `<main class="artm aedm" style="padding-bottom:150px"><div class="aed-main">
  ${notice}${cover}
  <div class="arttrow"><textarea class="arttitle" data-art="title" rows="1" placeholder="${esc(a.titlePh)}" maxlength="120" dir="${adir}">${esc(A.title)}</textarea><button class="aipill sm" data-a="art-titles" ${S.artBusy ? 'disabled' : ''}>${IC.ai}${esc(a.sugT)}</button></div>
  <label class="fl"><span class="artlab">${esc(a.sum)}</span><textarea class="inp" data-art="summary" rows="2" maxlength="300" dir="${adir}">${esc(A.summary)}</textarea><small class="arthint">${esc(a.sumHint)}</small></label>
  ${artBar(a)}
  <div class="abody${A.body ? '' : ' abody-e'}" contenteditable="true" data-art="body" dir="${adir}" data-ph="${esc(a.startPh)}">${A.body || ''}</div>
  ${A.id ? `<button class="artdel" data-a="art-del">${IC.trash}${esc(a.del)}</button>` : ''}
  </div><aside class="aed-side"><div class="card aedcard"><b class="aedh">${esc(a.ready)}</b>${todo.map(([d, l]) => `<span class="aedchk${d ? '' : ' off'}">${IC.check}${esc(l)}</span>`).join('')}</div>
  <div class="card aedcard"><b class="aedh">${esc(a.onPage)}</b>${prev}</div>
  <div class="aedbtns">${btnA}</div></aside>
  </main><div class="bottombar aedbar"><div class="in" style="display:grid;grid-template-columns:1fr 1.6fr;gap:10px">${btnA.replace(/class="btn (ghost|pri)"/g, 'class="btn $1" style="min-height:52px"')}</div></div>`;
}
// Keep S.ad in step with what the agent types (no re-render, so the cursor stays put).
function artSync() {
  const A = S.ad; if (!A) return; const q = s_ => document.querySelector(`[data-art="${s_}"]`);
  if (q('title')) A.title = q('title').value; if (q('summary')) A.summary = q('summary').value; if (q('body')) A.body = q('body').innerHTML;
}
function artLiveChk() {
  const A = S.ad; if (!A) return; const todo = artTodo(A);
  document.querySelectorAll('.aedchk').forEach((el, i) => el.classList.toggle('off', !todo[i][0]));
  document.querySelectorAll('[data-a="art-pub"]').forEach(b => todo.every(x => x[0]) ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true'));
  const pb = document.querySelector('.artprev b'); if (pb) pb.textContent = A.title || artW().titlePh;
  const ab = document.querySelector('.abody'); if (ab) ab.classList.toggle('abody-e', !ab.textContent.trim());
}
function artGrow(el) { if (el?.classList.contains('arttitle')) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }
async function artSave(status) {
  artSync(); const A = S.ad, a = artW(); if (!A) return;
  const lang = A.lang || (isHe(A.title + A.body) ? 'he' : 'en');
  if (status === 'published') { const miss = artTodo(A).filter(x => !x[0]).map(x => x[1]); if (miss.length) return toast(a.missing + miss.join(', ')); }
  let slug = A.slug || artSlugOf(A.aiSlug || A.title) || 'article-' + rid().slice(0, 6);
  const taken = new Set((S.arts || []).filter(x => x.id !== A.id).map(x => x.slug)); let base = slug, n = 2; while (taken.has(slug)) slug = `${base}-${n++}`;
  const row = { title: A.title.trim().slice(0, 120), summary: A.summary.trim().slice(0, 300), body_html: artClean(A.body), cover_url: A.cover || null, lang, status: status || A.status || 'draft', slug };
  try {
    let x;
    if (A.id) x = await db.updateArticle(A.id, row); else x = await db.insertArticle({ ...row, agent_id: S.me.id });
    S.arts = [x, ...(S.arts || []).filter(y => y.id !== x.id)];
    S.ad = { id: x.id, title: x.title, summary: x.summary, body: x.body_html, cover: x.cover_url, lang: x.lang, status: x.status, slug: x.slug };
    if (location.hash !== '#/aedit/' + x.id) history.replaceState(null, '', '#/aedit/' + x.id);
    if (row.status === 'published' && status === 'published') { render(); artLive(x); } else { render(); toast(a.saved); }
  } catch (e) { console.error(e); toast(t().err); }
}
async function artAI(body) { return ai({ mode: 'article', ...body }); }
async function artDraft() {
  const a = artW(), N = S.an || {}; if (!(N.topic || '').trim() && !(N.notes || '').trim()) return toast(a.needNotes);
  S.artBusy = 'draft'; render();
  try {
    const o = await artAI({ kind: 'draft', topic: N.topic, notes: N.notes });
    S.ad = { title: o.title, summary: o.summary, body: artClean(o.html), cover: artCoverPick(N.topic + ' ' + N.notes), lang: isHe(o.title + o.html) ? 'he' : 'en', status: 'draft', aiSlug: o.slug, fresh: 'ai' };
    S.an = null; S.artBusy = null; go('#/aedit/d');
  } catch (e) { console.error(e); S.artBusy = null; render(); toast(a.aiErr); }
}
let mammothP, pdfP;
const loadMammoth = () => mammothP ||= new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/mammoth.browser.min.js'; sc.onload = () => ok(window.mammoth); sc.onerror = no; document.head.appendChild(sc); });
const loadPdf = () => pdfP ||= import('./vendor/pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.mjs'; return m; });
async function artReadFile(f) {
  const name = (f.name || '').toLowerCase(), buf = await f.arrayBuffer();
  if (name.endsWith('.docx')) { const m = await loadMammoth(); const r = await m.convertToHtml({ arrayBuffer: buf }); return { html: artClean(r.value), text: artText(r.value) }; }
  if (name.endsWith('.pdf')) { const p = await loadPdf(); const doc = await p.getDocument({ data: buf }).promise; let txt = ''; for (let i = 1; i <= Math.min(doc.numPages, 30); i++) { const pg = await doc.getPage(i); const c = await pg.getTextContent(); let last = null; c.items.forEach(it => { if (last && Math.abs(it.transform[5] - last) > 14) txt += '\n'; if (last && Math.abs(it.transform[5] - last) > 22) txt += '\n'; txt += it.str + (it.hasEOL ? '\n' : ' '); last = it.transform[5]; }); txt += '\n\n'; } return { text: txt.replace(/[ \t]+\n/g, '\n').trim() }; }
  if (name.endsWith('.txt') || f.type.startsWith('text/')) { const txt = new TextDecoder().decode(buf); return { text: txt }; }
  throw new Error('type');
}
function artImp() {
  const a = artW();
  sheet(`<div class="artimps"><h2>${esc(a.impH)}</h2><label class="fl"><span class="artlab">${esc(a.impPaste)}</span><textarea class="inp" data-art="imp" rows="6" placeholder="${esc(a.impPh)}" dir="auto"></textarea></label>
  <label class="btn ghost full">${I('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v3h16v-3"/>', 20)}<span data-impfile>${esc(a.impFile)}</span><input type="file" accept=".docx,.pdf,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" data-art="imp-file" hidden></label>
  <p class="artimpn">${esc(a.impNote)}</p><p class="artai">${IC.ai}<span>${esc(a.impAi)}</span></p>
  <button class="btn pri full" data-a="art-impgo">${esc(a.impGo)}</button></div>`);
}
async function artImpGo() {
  const a = artW(), ta = document.querySelector('[data-art="imp"]'), txt = (ta?.value || '').trim();
  if (txt.length < 40) return toast(a.impShort);
  const b = document.querySelector('[data-a="art-impgo"]'); if (b) { b.disabled = true; b.innerHTML = `<span class="spin sm"></span>${esc(a.aiBusy)}`; }
  try {
    const o = await artAI({ kind: 'import', text: txt });
    S.ad = { title: o.title, summary: o.summary, body: artClean(o.html), cover: artCoverPick(txt), lang: isHe(txt) ? 'he' : 'en', status: 'draft', aiSlug: o.slug, fresh: 'import' };
  } catch (e) { console.error(e); S.ad = { title: '', summary: '', body: textToHtml(txt), cover: artCoverPick(txt), lang: isHe(txt) ? 'he' : 'en', status: 'draft', fresh: 'import' }; }
  closeSheet(); go('#/aedit/d');
}
function artFromL() {
  const a = artW(), P = artPhotos();
  sheet(`<div class="artimps"><h2>${esc(a.coverH)}</h2>${P.length ? `<div class="artpick">${P.slice(0, 30).map(p => `<button data-a="art-pickc" data-v="${esc(p.u)}"><img src="${esc(p.u)}" alt="" loading="lazy"></button>`).join('')}</div>` : `<p class="artimpn">${esc(a.noPhotos)}</p>`}</div>`);
}
function artCoverSheet() {
  const a = artW();
  sheet(`<div class="artimps"><h2>${esc(a.cover)}</h2><label class="btn ghost full">${I('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v3h16v-3"/>', 20)}${esc(a.upPh)}<input type="file" accept="image/*" data-art="cover-file" hidden></label><button class="btn ghost full" data-a="art-fromL">${IC.home}${esc(a.fromL)}</button></div>`);
}
async function artUploadCover(f) {
  try { toast(artW().aiBusy.replace('AI', '').trim() || '…', 1500); const b = await resize(f, 1600), url = await db.upload(`${S.me.id}/articles/${rid()}.jpg`, b); artSync(); S.ad.cover = url; closeSheet(); render(); } catch (e) { console.error(e); toast(t().err); }
}
function artAiMenu() { const a = artW(); sheet(`<div class="artimps"><h2>${esc(a.aiMenu)}</h2><div class="aimenu">${a.aiAll.map(([k, l]) => `<button class="aipill lg" data-a="art-act" data-v="${k}">${IC.ai}${esc(l)}</button>`).join('')}</div></div>`); }
async function artTitles() {
  artSync(); const a = artW(), A = S.ad; if (!artText(A.body).trim() && !A.title.trim()) return toast(a.needNotes);
  S.artBusy = 'title'; closeSheet(); render();
  try { const o = await artAI({ kind: 'title', title: A.title, html: A.body, lang: A.lang || S.lang }); S.artBusy = null; render();
    sheet(`<div class="artimps"><h2>${esc(a.titlesH)}</h2><div class="titlepick">${(o.options || []).map(x => `<button data-a="art-usetitle" data-v="${esc(x)}" dir="auto">${esc(x)}</button>`).join('')}</div></div>`);
  } catch (e) { console.error(e); S.artBusy = null; render(); toast(a.aiErr); }
}
async function artAct(kind) {
  if (kind === 'title') return artTitles();
  artSync(); const a = artW(), A = S.ad; if (!artText(A.body).trim()) return toast(a.needNotes);
  const to = (A.lang || S.lang) === 'he' ? 'en' : 'he';
  S.artBusy = kind; closeSheet(); render();
  try {
    const o = await artAI({ kind, title: A.title, summary: A.summary, html: A.body, to, lang: A.lang || S.lang });
    A.body = artClean(o.html) || A.body; if (kind === 'translate') { A.title = o.title || A.title; A.summary = o.summary || A.summary; A.lang = to; }
    S.artBusy = null; render();
  } catch (e) { console.error(e); S.artBusy = null; render(); toast(a.aiErr); }
}
async function artIgImage(x) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const img = x.cover_url ? await new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = x.cover_url; }) : null;
  const ph = 760; if (img) { const s_ = Math.max(W / img.naturalWidth, ph / img.naturalHeight), iw = img.naturalWidth * s_, ih = img.naturalHeight * s_; g.drawImage(img, (W - iw) / 2, (ph - ih) / 2, iw, ih); } else { g.fillStyle = '#F1F0EE'; g.fillRect(0, 0, W, ph); }
  const rtl = x.lang === 'he'; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left'; const X = rtl ? W - 72 : 72;
  g.fillStyle = '#1A66FF'; g.font = '600 34px Figtree, Heebo, sans-serif'; g.fillText(rtl ? 'מאמר חדש' : 'NEW ARTICLE', X, ph + 84);
  g.fillStyle = '#1C1917'; g.font = '700 64px Figtree, Heebo, sans-serif';
  const words = (x.title || '').split(' '), lines = []; let ln = ''; words.forEach(w => { const tst = ln ? ln + ' ' + w : w; if (g.measureText(tst).width > W - 144 && ln) { lines.push(ln); ln = w; } else ln = tst; }); if (ln) lines.push(ln);
  lines.slice(0, 4).forEach((l, i) => g.fillText(l, X, ph + 170 + i * 78));
  g.fillStyle = '#57534E'; g.font = '500 34px Figtree, Heebo, sans-serif'; g.fillText(`${S.me?.name || ''} · diradeals.com/${S.me?.slug || ''}`, X, H - 70);
  return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
}
function artLive(x) {
  const a = artW(), u = artUrl(x), e_ = encodeURIComponent;
  const b = (ic, l, act) => `<button class="artsh" data-a="${act}"><span class="artsh-i">${ic}</span>${esc(l)}</button>`;
  const LI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>';
  const FB = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>';
  const WA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#1FA855" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 13.6c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.1z"/></svg>';
  S.artShare = { x, u, li: 'https://www.linkedin.com/sharing/share-offsite/?url=' + e_(utm(u, 'linkedin')), fb: 'https://www.facebook.com/sharer/sharer.php?u=' + e_(utm(u, 'facebook')), wa: 'https://wa.me/?text=' + e_(x.title + '\n' + utm(u, 'whatsapp')) };
  sheet(`<div class="artlive"><span class="artlive-i">${IC.check}</span><h2>${esc(a.liveT)}</h2><p>${esc(a.liveP)}</p>${S.launched === false ? `<p class="artimpn">${esc(a.prevNote)}</p>` : ''}<div class="artprev">${x.cover_url ? `<img src="${esc(x.cover_url)}" alt="">` : ''}<div><b dir="auto">${esc(x.title)}</b><small dir="ltr">${esc(u.replace(/^https?:\/\//, ''))}</small></div></div>
  <div class="artshg">${b(LI, a.shLi, 'art-sh-li')}${b(FB, a.shFb, 'art-sh-fb')}${b(WA, a.shWa, 'art-sh-wa')}${b(IC.post, a.shIg, 'art-sh-ig')}</div>
  <div class="grid2" style="gap:8px"><button class="btn ghost" data-a="art-sh-copy">${IC.copy}${esc(a.shCopy)}</button><a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${IC.eye}${esc(a.view)}</a></div></div>`);
}
function artDel() { const a = artW(); sheet(`<div class="artimps"><h2>${esc(a.delQ)}</h2><p class="artimpn">${esc(a.delP)}</p><div class="grid2"><button class="btn ghost" data-a="close-sheet">${esc(a.cancel)}</button><button class="btn danger" data-a="art-delyes">${esc(a.delYes)}</button></div></div>`); }
async function artOnClick(el) {
  const k = el.dataset.a, a = artW();
  if (k === 'art-new') { S.an = null; S.ad = null; return go('#/anew'); }
  if (k === 'art-idea') { const i = document.querySelector('[data-art="topic"]'); if (i) { i.value = el.dataset.v; (S.an ||= {}).topic = el.dataset.v; i.focus(); } return; }
  if (k === 'art-self') { S.ad = { title: '', summary: '', body: '', cover: null, lang: S.lang, status: 'draft' }; return go('#/aedit/d'); }
  if (k === 'art-draft') return artDraft();
  if (k === 'art-imp') return artImp();
  if (k === 'art-impgo') return artImpGo();
  if (k === 'art-h2' || k === 'art-ul') { const ab = document.querySelector('.abody'); if (!ab) return; ab.focus(); if (k === 'art-ul') document.execCommand('insertUnorderedList'); else { const cur = document.queryCommandValue('formatBlock').toLowerCase(); document.execCommand('formatBlock', false, cur === 'h2' ? 'p' : 'h2'); } artSync(); artLiveChk(); return; }
  if (k === 'art-ai') { artSync(); return artAiMenu(); }
  if (k === 'art-act') return artAct(el.dataset.v);
  if (k === 'art-titles') return artTitles();
  if (k === 'art-usetitle') { artSync(); S.ad.title = el.dataset.v; closeSheet(); return render(); }
  if (k === 'art-cover') { artSync(); return artCoverSheet(); }
  if (k === 'art-fromL') { artSync(); return artFromL(); }
  if (k === 'art-pickc') { S.ad.cover = el.dataset.v; closeSheet(); return render(); }
  if (k === 'art-save') return artSave(S.ad?.status || 'draft');
  if (k === 'art-pub') return artSave('published');
  if (k === 'art-unpub') return artSave('draft');
  if (k === 'art-del') { artSync(); return artDel(); }
  if (k === 'art-delyes') { try { await db.removeArticle(S.ad.id); S.arts = (S.arts || []).filter(x => x.id !== S.ad.id); S.ad = null; closeSheet(); go('#/articles'); } catch (e) { console.error(e); toast(t().err); } return; }
  const SH = S.artShare; if (!SH) return;
  if (k === 'art-sh-li') return window.open(SH.li, '_blank', 'noopener');
  if (k === 'art-sh-fb') return window.open(SH.fb, '_blank', 'noopener');
  if (k === 'art-sh-wa') return window.open(SH.wa, '_blank', 'noopener');
  if (k === 'art-sh-copy') { await copy(utm(SH.u, 'share')); return toast(a.copied); }
  if (k === 'art-sh-ig') {
    try { const blob = await artIgImage(SH.x), file = new File([blob], 'dira-article.jpg', { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: SH.x.title + ' ' + utm(SH.u, 'instagram') }); } catch {} }
      else { const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'dira-article.jpg'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
      copy(SH.x.title + '\n' + SH.u);
    } catch (e) { console.error(e); toast(t().err); }
  }
}
document.addEventListener('click', async e => { const b = e.target.closest('[data-a="adm-pro"]'); if (!b || !S.admin) return; e.preventDefault(); const to = isPro(S.me) ? 'free' : 'member'; try { await db.adminSetMyPlan(to); S.me.plan = to; S.me.plan_until = null; render(); toast(S.lang === 'he' ? (to === 'member' ? 'חזרתם לפרו' : 'עכשיו אתם סוכן בחינם') : (to === 'member' ? 'Back on Pro' : 'You are now a free agent')); } catch (err) { console.error(err); toast(t().err); } });
document.addEventListener('click', e => { const el = e.target.closest('[data-a^="art-"]'); if (!el || el.disabled) return; e.preventDefault(); artOnClick(el); });
document.addEventListener('input', e => {
  const k = e.target.dataset?.art; if (!k) return;
  if (k === 'topic' || k === 'notes') { (S.an ||= { topic: '', notes: '' })[k] = e.target.value; return; }
  if (['title', 'summary', 'body'].includes(k)) { artSync(); artGrow(e.target); artLiveChk(); }
});
document.addEventListener('change', async e => {
  const k = e.target.dataset?.art, f = e.target.files?.[0]; if (!k || !f) return; e.target.value = '';
  if (k === 'cover-file') return artUploadCover(f);
  if (k === 'imp-file') { const a = artW(), lab = document.querySelector('[data-impfile]'); if (lab) lab.textContent = a.impRead;
    try { const r = await artReadFile(f), ta = document.querySelector('[data-art="imp"]'); if (ta) ta.value = (r.text || '').trim(); if (lab) lab.textContent = f.name; if (!(r.text || '').trim()) toast(a.impBad); } catch (err) { console.error(err); if (lab) lab.textContent = a.impFile; toast(a.impBad); } }
});
// Paste keeps only simple formatting (no fonts or colours from Word or websites).
document.addEventListener('paste', e => {
  const ab = e.target.closest?.('.abody'); if (!ab) return; e.preventDefault();
  const html = e.clipboardData.getData('text/html'), txt = e.clipboardData.getData('text/plain');
  document.execCommand('insertHTML', false, html ? artClean(html) : textToHtml(txt)); artSync(); artLiveChk();
});

function vVideos() {
  // My videos r31 (Yossi 31 Dec): both sections are the same 2-per-row grid of 3:4 tiles. An empty slot is the dashed add tile
  // (same as the photo add tile): tap to record, small icon to upload. Bigger section titles, no card boxes, no + Add link.
  const w = t(), V = S.videos, intro = V.find(v => v.kind === 'about'), homes = V.filter(v => v.kind !== 'about'), he = S.lang === 'he';
  const play = `<span class="vtpl">${I('<path d="M8 5.5v13l11-6.5z"/>', 18, 'fill="#fff" stroke="none"')}</span>`;
  const addTile = (intro1) => `<button class="vadd" data-a="v-add"${intro1 ? ' data-intro="1"' : ''} aria-label="${esc(intro1 ? (he ? 'הוספת היכרות' : 'Add intro') : (he ? 'הוספת סרטון' : 'Add video'))}">${I('<path d="M12 5v14M5 12h14"/>', 28)}</button>`;
  const info = (txt) => `<p class="vnote">${esc(txt)}</p>`;
  const tile = (v, title, sub) => { const [st, c] = vStatus(v); return `<button class="vg2" data-a="v-menu" data-id="${v.id}"><span class="vtile">${v.poster_url ? `<img src="${esc(v.poster_url)}" alt="">` : ''}${play}</span><b dir="auto">${esc(title)}</b><span class="vst"><span class="dot" style="background:${c}"></span>${esc(sub || st)} · ${esc(w.v_views(v.views || 0))}</span></button>`; };
  const homeTitle = v => { const x = S.listings.find(l => l.id === v.listing_id); return x ? addrLine(x) : (v.title || w.v_noL); };
  return header() + `<main class="vpage"><div class="ptitle"><h1>${esc(w.v_h)}</h1></div>
  <section class="vsec"><h2 class="vh2">${esc(w.v_inH)}</h2>
  <div class="vgrid2">${intro ? tile(intro, intro.title || w.v_inH) : addTile(true)}</div></section>
  <section class="vsec"><h2 class="vh2">${esc(w.v_homeH)}${homes.length ? ` <span class="vcnt">${homes.length}</span>` : ''}</h2>
  
  <div class="vgrid2">${addTile(false)}${homes.map(v => tile(v, homeTitle(v))).join('')}</div></section>
  </main>` + nav(2);
}
function vVidForm(id) {
  const w = t(), ed = id ? S.videos.find(v => v.id === id) : null;
  if (id && !ed) { setTimeout(() => go('#/videos')); return ''; }
  if (!id && !S.vd) { setTimeout(() => go('#/videos')); return ''; }
  const D = S.vf ||= ed ? { id, kind: ed.kind, listing_id: ed.listing_id || '', title: ed.title || '', lang: ed.lang || S.lang, show: ed.kind === 'about' || ed.on_listing || ed.on_page } : { lang: S.lang, kind: S.vKind || (S.videos.some(v => v.kind === 'about') ? 'listing' : 'about'), listing_id: '', title: w.v_hiMe((S.me?.name || '').split(' ')[0] || ''), show: true, auto: true };
  const src = ed ? ed.url : S.vd.url, poster = ed ? ed.poster_url : S.vd.poster, x = S.listings.find(l => l.id === D.listing_id);
  // Listing videos show on Dira Deals only for Pro agents (Yossi 28 Dec). Free agents can still pick it; it shows once they're Pro.
  const pro = isPro(S.me), proTag = `<span class="pro-t">${esc(w.proT)}</span>`;
  const radio = (on, v, ic, h, sub, tag = '') => `<button class="vradio" aria-pressed="${on}" data-a="vf-show" data-v="${v}"><span class="rd"></span><span style="display:flex;flex-direction:column;gap:2px;text-align:start"><b>${ic}${esc(h)}${tag}</b><small>${esc(sub)}</small></span></button>`;
  const pickRow = x ? `<button class="prow sel" data-a="vf-pick">${x.main_photo_url || x.photos?.[0] ? `<img src="${esc(x.main_photo_url || x.photos[0])}" alt="">` : `<span class="noph">${IC.img}</span>`}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:start"><b>${esc(addrLine(x))}</b><small>${esc(metaLine(x))}</small></span><span style="color:var(--t3)">▾</span></button>` : `<button class="btn ghost full" style="min-height:52px" data-a="vf-pick">${IC.home}${esc(w.v_pick)}</button>`;
  return backHeader(ed ? w.v_edit : w.v_new, '#/videos') + `<main style="padding-bottom:170px">
  <div style="display:flex;justify-content:center"><video class="vprev" src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ''} controls playsinline preload="metadata"></video></div>
  <section class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px"><span class="lbl" style="font-size:15px">${esc(w.v_abt)}</span>
  <div class="seg" style="grid-template-columns:1fr 1fr">${[['about', w.v_me], ['listing', w.v_lst]].map(([k, l]) => `<button aria-pressed="${D.kind === k}" data-a="vf-kind" data-v="${k}">${esc(l)}</button>`).join('')}</div>
  ${D.kind === 'listing' ? pickRow : `<p class="help" style="margin:0">${esc(w.v_intro)}</p>`}
  <label class="fld"><span class="lbl">${esc(w.v_title)}</span><input class="inp" data-a="vf-title" maxlength="70" value="${esc(D.title)}"></label>
  <div class="fld"><span class="lbl">${esc(w.v_lang)}</span><div class="seg" style="grid-template-columns:1fr 1fr 1fr">${[['en', w.v_langs[0]], ['he', w.v_langs[1]], ['both', w.v_langs[2]]].map(([k, l]) => `<button aria-pressed="${D.lang === k}" data-a="vf-lang" data-v="${k}">${esc(l)}</button>`).join('')}</div><p class="help" style="margin:0">${esc(w.v_langP)}</p></div></section>
  ${D.kind === 'listing' ? `<section class="card" style="padding:16px;display:flex;flex-direction:column;gap:10px"><span class="lbl" style="font-size:15px">${esc(w.v_show)}</span>${pro ? radio(D.show, '1', IC.globe, w.v_onL, w.v_onLs) : radio(D.show, '1', IC.globe, w.v_onL, S.lang === 'he' ? 'מופיע ב-Dira Deals עם פרו. עד אז הוא נשמר באפליקציה.' : 'Shows on Dira Deals with Pro. Until then it stays in your app.', proTag)}${radio(!D.show, '0', IC.lock, w.v_app, w.v_apps)}</section>` : ''}
  <p class="help center" style="margin:0">${esc(w.v_shareAll)}</p>
  ${ed ? `<button class="btn soft full" style="min-height:48px;color:var(--red)" data-a="v-del" data-id="${ed.id}">${IC.trash}${esc(w.v_del)}</button>` : ''}
  </main><div class="vbar"><button class="btn pri full" style="min-height:54px;font-size:17px" data-a="vf-save">${esc(ed ? w.v_saveCh : w.v_save)}</button></div>`;
}
// Recorder: full-screen camera with a 60-second limit. Lives outside render() so the camera keeps running.
let R = null;
function recPick() { const c = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']; return c.find(m => window.MediaRecorder?.isTypeSupported?.(m)) || ''; }
async function recOpen(facing = 'user') {
  const w = t(); recClose(true);
  const el = document.createElement('div'); el.className = 'vrec'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.dir = S.lang === 'he' ? 'rtl' : 'ltr';
  el.innerHTML = `<video class="cam" playsinline muted autoplay></video><div class="rtop"><button class="rbtn" data-a="rec-x" aria-label="${esc(w.p_close || 'Close')}">${IC.close}</button><span class="rtime" dir="ltr"><span class="rdot"></span><span data-rt>0:00</span> / 1:00</span><span style="width:44px"></span></div>
  <p class="rtip">${esc(w.v_tip)}</p><div class="rbot"><label class="rside">${IC.img}<span>${esc(w.v_upl)}</span><input type="file" accept="video/*" data-a="v-file" style="position:absolute;inset:0;opacity:0"></label><button class="rgo" data-a="rec-go" aria-label="${esc(w.v_start)}"><span></span></button><button class="rside" data-a="rec-flip" aria-label="${esc(w.v_flip)}"><span class="rround">${IC.flipcam}</span></button></div>`;
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  R = { el, facing, chunks: [], t0: 0, timer: null };
  try {
    R.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 720 }, height: { ideal: 1280 }, aspectRatio: { ideal: 9 / 16 } }, audio: { echoCancellation: true, noiseSuppression: true } });
    if (!R || R.el !== el) { R?.stream?.getTracks().forEach(x => x.stop()); return; }
    const v = el.querySelector('.cam'); v.srcObject = R.stream; v.classList.toggle('mirror', facing === 'user'); await v.play().catch(() => {});
  } catch (e) { console.error(e); el.querySelector('.rtip').textContent = w.v_cam; el.querySelector('.rgo').disabled = true; }
}
function recClose(quiet) { if (!R) return; clearInterval(R.timer); try { R.mr?.state === 'recording' && (R.cancel = true, R.mr.stop()); } catch {} R.stream?.getTracks().forEach(x => x.stop()); R.el.remove(); R = null; document.body.style.overflow = ''; }
function recToggle() {
  if (!R?.stream) return;
  if (R.mr?.state === 'recording') return R.mr.stop();
  const mime = recPick(); R.chunks = []; R.cancel = false;
  R.mr = new MediaRecorder(R.stream, mime ? { mimeType: mime, videoBitsPerSecond: 2_200_000, audioBitsPerSecond: 96_000 } : undefined);
  R.mr.ondataavailable = e => e.data.size && R?.chunks.push(e.data);
  R.mr.onstop = () => { if (!R || R.cancel) return; const type = (R.mr.mimeType || mime || 'video/webm').split(';')[0]; const blob = new Blob(R.chunks, { type }); const dur = (Date.now() - R.t0) / 1000; recClose(true); takeVideo(blob, Math.min(dur, VMAX)); };
  R.mr.start(1000); R.t0 = Date.now(); R.el.classList.add('on'); R.el.querySelector('.rgo').setAttribute('aria-label', t().v_stop); R.el.querySelector('.rtip').hidden = true;
  R.timer = setInterval(() => { if (!R) return; const s = (Date.now() - R.t0) / 1000; R.el.querySelector('[data-rt]').textContent = fmtDur(Math.min(s, VMAX)); if (s >= VMAX) R.mr.stop(); }, 250);
}
function vidMeta(url) { return new Promise(ok => { const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.src = url; v.onloadedmetadata = () => { const d = v.duration; if (d === Infinity || !isFinite(d)) { v.currentTime = 1e9; v.ontimeupdate = () => { v.ontimeupdate = null; ok({ v, dur: v.duration }); }; } else ok({ v, dur: d }); }; v.onerror = () => ok({ v: null, dur: 0 }); setTimeout(() => ok({ v, dur: v.duration || 0 }), 6000); }); }
function vidPoster(url) { return new Promise(ok => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url; const grab = () => { try { const W0 = v.videoWidth, H0 = v.videoHeight; if (!W0) return ok(null); const sc = Math.min(1, 720 / Math.max(W0, H0)); const c = document.createElement('canvas'); c.width = Math.round(W0 * sc); c.height = Math.round(H0 * sc); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => ok(b), 'image/jpeg', .82); } catch { ok(null); } }; v.onloadeddata = () => { v.currentTime = Math.min(.6, (v.duration || 1) / 2); }; v.onseeked = grab; v.onerror = () => ok(null); setTimeout(() => ok(null), 8000); }); }
// Big phone videos are re-recorded at a lower bitrate in the browser (takes as long as the clip).
async function vidShrink(file, dur, onp) {
  const url = URL.createObjectURL(file), v = document.createElement('video'); v.src = url; v.playsInline = true; v.muted = false; v.volume = 0.0001; await new Promise(r => { v.onloadedmetadata = r; v.onerror = r; });
  const sc = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)); const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * sc / 2) * 2; c.height = Math.round(v.videoHeight * sc / 2) * 2; const g = c.getContext('2d');
  const vs = c.captureStream(30); let as = null;
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(v); const dst = ac.createMediaStreamDestination(); src.connect(dst); as = dst.stream; } catch {}
  const st = new MediaStream([...vs.getVideoTracks(), ...(as ? as.getAudioTracks() : [])]); const mime = recPick();
  const mr = new MediaRecorder(st, mime ? { mimeType: mime, videoBitsPerSecond: 2_000_000, audioBitsPerSecond: 96_000 } : undefined); const ch = [];
  mr.ondataavailable = e => e.data.size && ch.push(e.data);
  const done = new Promise(r => mr.onstop = r);
  let raf; const draw = () => { g.drawImage(v, 0, 0, c.width, c.height); onp && onp(v.currentTime / (dur || v.duration || 1)); if (!v.ended) raf = requestAnimationFrame(draw); };
  mr.start(1000); await v.play(); draw(); await new Promise(r => v.onended = r); cancelAnimationFrame(raf); mr.stop(); await done; URL.revokeObjectURL(url);
  return new Blob(ch, { type: (mr.mimeType || mime || 'video/webm').split(';')[0] });
}
async function takeVideo(blob, dur) {
  const w = t(); const url = URL.createObjectURL(blob);
  if (!dur) dur = (await vidMeta(url)).dur;
  if (dur > VMAX + 1.5) { URL.revokeObjectURL(url); return toast(w.v_long, 4000); }
  let b = blob;
  if (b.size > VBYTES) {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { URL.revokeObjectURL(url); return toast(w.v_big, 4000); }
    sheet(`<div style="padding:12px 4px 20px;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center"><span class="spin"></span><b style="font-size:17px;color:var(--ink)">${esc(w.v_prep)}</b><span class="help" data-pp>0%</span></div>`);
    try { b = await vidShrink(blob, dur, p => { const e = $('[data-pp]'); if (e) e.textContent = Math.round(Math.min(1, p) * 100) + '%'; }); } catch (e) { console.error(e); closeSheet(); return toast(w.v_big, 4000); }
    closeSheet(); if (b.size > VBYTES) { URL.revokeObjectURL(url); return toast(w.v_big, 4000); }
  }
  const url2 = b === blob ? url : URL.createObjectURL(b);
  const pb = await vidPoster(url2);
  const vd = { blob: b, url: url2, dur, posterBlob: pb, poster: pb ? URL.createObjectURL(pb) : '' };
  if (S.vTarget === 'form' && S.form) { S.vTarget = null; S.form.video = vd; render(); return; }
  S.vd = vd; S.vf = null; go('#/vnew');
}
async function vfSave() {
  const w = t(), D = S.vf; if (!D) return;
  if (D.kind === 'listing' && !D.listing_id) { return toast(w.v_pick); }
  const btn = $('[data-a="vf-save"]'); if (btn) { btn.disabled = true; btn.textContent = w.v_upping; }
  const ed = D.id ? S.videos.find(v => v.id === D.id) : null, about = D.kind === 'about';
  const f = about ? { kind: 'about', lang: D.lang || S.lang, listing_id: null, title: D.title.trim() || null, on_page: true, on_listing: false, home_status: ed && ed.kind === 'about' && ['approved', 'review'].includes(ed.home_status) ? ed.home_status : 'review' }
    : { kind: 'listing', lang: D.lang || S.lang, listing_id: D.listing_id, title: D.title.trim() || null, on_page: !!D.show, on_listing: !!D.show, home_status: 'none' };
  const retire = async keep => { for (const o of S.videos.filter(v => v.kind === 'about' && v.id !== keep && (v.on_page || v.home_status !== 'none'))) { try { const n = await db.updateVideo(o.id, { on_page: false, home_status: 'none' }); S.videos = S.videos.map(q => q.id === n.id ? n : q); } catch (e) { console.error(e); } } };
  try {
    if (ed) { const v = await db.updateVideo(ed.id, f); S.videos = S.videos.map(x => x.id === v.id ? v : x); if (about) await retire(v.id); S.vf = null; go('#/videos'); return toast(w.saved); }
    const uid = S.me.id, key = rid(), ext = S.vd.blob.type.includes('mp4') ? 'mp4' : S.vd.blob.type.includes('quicktime') ? 'mov' : 'webm';
    const url = await db.uploadVideo(`${uid}/${key}.${ext}`, S.vd.blob);
    const poster = S.vd.posterBlob ? await db.uploadVideo(`${uid}/${key}.jpg`, S.vd.posterBlob).catch(() => null) : null;
    const v = await db.insertVideo({ agent_id: uid, url, poster_url: poster, duration_s: Math.round(S.vd.dur || 0), ...f });
    S.videos = [v, ...S.videos]; if (about) await retire(v.id);
    const blob = S.vd.blob; S.vd = null; S.vf = null; go('#/videos');
    setTimeout(() => vLiveSheet(v, blob), 60);
  } catch (e) { console.error(e); toast(t().err); if (btn) { btn.disabled = false; btn.textContent = ed ? w.v_saveCh : w.v_save; } }
}
function vLiveSheet(v, blob) {
  const w = t(); S.vShare = blob ? { v, blob } : { v };
  sheet(`<div style="display:flex;flex-direction:column;gap:12px;padding:4px 4px 8px"><h2 style="font-size:20px;font-weight:600;color:var(--ink)">${esc(v.on_page ? w.v_live : w.saved)}</h2><p style="font-size:15px;line-height:1.5;color:var(--t2)">${esc(!isPro(S.me) ? (v.kind === 'about' ? (S.lang === 'he' ? 'הסרטון בעמוד שלכם עכשיו. עם פרו הוא מופיע גם בדף הבית.' : 'It is on your page now. With Pro it also plays on the Dira Deals home page.') : (S.lang === 'he' ? 'נשמר באפליקציה. עם פרו הוא מופיע בעמוד הנכס ב-Dira Deals.' : 'Saved in your app. With Pro it shows on the listing page on Dira Deals.')) : v.home_status === 'review' ? w.v_liveH : v.on_page ? w.v_liveP : w.v_apps)}</p><button class="btn pri full" style="min-height:52px" data-a="v-share" data-id="${v.id}">${IC.share}${esc(w.v_share)}</button><button class="btn soft full" style="min-height:48px" data-a="close-sheet">${esc(w.done)}</button></div>`);
}
async function vShare(id) {
  const v = S.videos.find(x => x.id === id); if (!v) return; const u = utm(`${CFG.site}/${S.lang}/agent/${S.me.slug}?v=${v.id}`, 'share');
  try {
    let blob = S.vShare?.v?.id === id ? S.vShare.blob : null;
    if (!blob && navigator.canShare) { const r = await fetch(v.url); blob = await r.blob(); }
    if (blob) { const f = new File([blob], `dira-video.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, { type: blob.type }); if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: (v.title ? v.title + '\n' : '') + u }); return; } }
    if (navigator.share) { await navigator.share({ title: v.title || '', url: u }); return; }
  } catch (e) { if (e?.name === 'AbortError') return; console.error(e); }
  copy(u); toast(t().copied || 'Link copied');
}
function vAddSheet(intro1) {
  const he = S.lang === 'he';
  sheet(`<div class="menu"><button class="mi" data-a="${intro1 ? 'v-rec-intro' : 'v-rec'}">${IC.vcam}<span>${esc(he ? 'צילום סרטון' : 'Record a video')}</span></button><label class="mi" style="position:relative;cursor:pointer">${I('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', 20)}<span>${esc(he ? 'בחירה מהטלפון' : 'Choose from your phone')}</span><input type="file" accept="video/*" data-a="v-file"${intro1 ? ' data-intro="1"' : ''} style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>`);
}
function vMenu(id) {
  const w = t(), v = S.videos.find(x => x.id === id); if (!v) return;
  sheet(`<div class="menu">${v.kind === 'about' ? `<button class="mi" data-a="v-rec-intro">${IC.vcam}<span>${esc(S.lang === 'he' ? 'צילום היכרות חדשה' : 'Record a new intro')}</span></button>` : ''}<button class="mi" data-a="v-watch" data-url="${esc(v.url)}">${IC.play.replace('#fff', 'currentColor')}<span>${esc(w.v_watch)}</span></button><button class="mi" data-a="v-share" data-id="${id}">${IC.share}<span>${esc(w.v_share)}</span></button><button class="mi" data-a="v-edit" data-id="${id}">${IC.edit}<span>${esc(w.v_editD)}</span></button><button class="mi" data-a="v-del" data-id="${id}" style="color:var(--red)">${IC.trash}<span>${esc(w.v_del)}</span></button></div>`);
}
function vWatch(url) {
  closeSheet(); const el = document.createElement('div'); el.className = 'vrec'; el.innerHTML = `<video class="cam" src="${esc(url)}" playsinline controls autoplay></video><div class="rtop"><button class="rbtn" data-a="w-x" aria-label="Close">${IC.close}</button></div>`; document.body.appendChild(el); document.body.style.overflow = 'hidden';
}

/* ---------- create (+) and the listing picker ---------- */
function createSheet() {
  const w = t(), o = (a, ic, h, sub) => `<button class="mi popt" data-a="${a}"><span class="pic">${ic}</span><span style="flex:1;display:flex;flex-direction:column;gap:2px;text-align:start"><b>${esc(h)}</b><small>${esc(sub)}</small></span></button>`;
  sheet(`<h2 style="font-size:20px;font-weight:600;color:var(--ink);margin:4px 4px 8px">${esc(w.c_h)}</h2>${o('c-listing', IC.home, w.c_l, w.c_ls)}${o('c-post', IC.posts, w.c_p, w.c_ps)}${o('c-video', IC.vid, w.c_v, w.c_vs)}`);
}
const liveListings = () => S.listings.filter(x => !x.is_draft && x.status !== 'hidden');
function pickListing(cb, sel) {
  const w = t(), L = liveListings(); S.pickCb = cb;
  const row = x => { const ph = x.main_photo_url || x.photos?.[0]; return `<button class="mi prow${x.id === sel ? ' on' : ''}" data-a="pick-l" data-id="${x.id}" data-s="${esc([addrLine(x), hoodName(x), cityName(x)].join(' ').toLowerCase())}">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : `<span class="noph">${IC.img}</span>`}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:start"><b>${esc(addrLine(x))}</b><small>${esc(metaLine(x))}</small><b class="price" style="font-size:14px">${esc(fmtPrice(x))}</b></span>${x.id === sel ? `<span style="color:var(--blue);display:flex">${IC.check}</span>` : ''}</button>`; };
  sheet(`<h2 style="font-size:20px;font-weight:600;color:var(--ink);margin:4px 4px 8px">${esc(w.v_pickH)}</h2>${L.length > 5 ? `<label class="inp msearch" style="margin-bottom:6px">${IC.search}<input type="search" data-a="pick-q" placeholder="${esc(w.m_search)}" aria-label="${esc(w.m_search)}"></label>` : ''}<div class="plist">${L.map(row).join('')}</div>`, true);
}
function createPost() {
  closeSheet();
  if (!liveListings().length) { S.form = { ...emptyForm(), isNew: true, forPost: true }; go('#/add'); return; }
  setTimeout(() => pickListing(id => go('#/post/' + id)), 60);
}
function postMenu(pid) {
  const w = t(), p = S.posts.find(q => q.id === pid); if (!p) return;
  const x = S.listings.find(l => l.id === p.listing_id);
  sheet(`<div style="display:flex;gap:12px;align-items:center;padding:4px 4px 12px">${p.thumb_url ? `<img src="${esc(p.thumb_url)}" alt="" style="width:56px;height:70px;object-fit:cover;border-radius:8px">` : ''}<b style="font-size:17px;color:var(--ink)">${esc(x ? addrLine(x) : '')}</b></div>
  <button class="mi" data-a="pm-edit" data-id="${pid}">${IC.edit}<span>${esc(w.pm_edit)}</span></button><button class="mi" data-a="pm-share" data-id="${pid}">${IC.share}<span>${esc(w.pm_share)}</span></button>${x ? `<button class="mi" data-a="pm-listing" data-id="${pid}">${IC.home}<span>${esc(w.pm_listing)}</span></button>` : ''}<button class="mi" data-a="pm-del" data-id="${pid}" style="color:var(--red)">${IC.trash}<span>${esc(w.pm_del)}</span></button>`);
}

/* ---------- sheets ---------- */
function sheet(html) { closeSheet(); document.querySelectorAll('.toast').forEach(x => x.remove()); const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.dataset.a = 'close-sheet'; const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.innerHTML = '<span class="grab"></span>' + html; document.body.append(bg, sh); sh.querySelector('button')?.focus({ preventScroll: true }); sh.scrollTop = 0; }
function closeSheet(anim) {
  const els = document.querySelectorAll('.sheet,.sheet-bg');
  if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(e => e.remove()); return; }
  els.forEach(e => { e.classList.add('closing'); setTimeout(() => e.remove(), 170); });
}
// Phone keyboard: keep an open sheet sitting right on top of it.
function sheetAboveKeyboard() {
  const sh = document.querySelector('.sheet:not(.closing)'), v = window.visualViewport; if (!sh || !v || v.scale > 1.01) return;
  const gap = Math.round(document.documentElement.clientHeight - v.height - v.offsetTop), up = gap > 80 && !!sh.querySelector('input:focus,textarea:focus');
  sh.style.bottom = up ? gap + 'px' : ''; sh.style.maxHeight = v.height < window.innerHeight - 80 ? Math.round(v.height * .92) + 'px' : '';
}
window.visualViewport?.addEventListener('resize', sheetAboveKeyboard); window.visualViewport?.addEventListener('scroll', sheetAboveKeyboard);
// swipe a sheet down to close it
let shDrag = null, noClickUntil = 0;
// Phones use touch events: with pointer events iOS takes over the vertical pan and cancels the drag, so swipe-down never worked.
// The drag starts only when the sheet is scrolled to the top and the finger moves down; then we stop the page from scrolling.
const shStart = (sh, y, target) => { if (!sh || target.closest('input,textarea,select,[data-crop],input[type=range]') || sh.scrollTop > 0 || matchMedia('(min-width:1100px)').matches && document.documentElement.classList.contains('dsb')) return; shDrag = { sh, y, dy: 0 }; };
const shMove = (y, ev) => { const d = shDrag; if (!d) return; const dy = y - d.y; if (!d.moved && (dy < 0 || d.sh.scrollTop > 0)) { shDrag = null; return; } d.dy = Math.max(0, dy); if (d.dy > 6) { d.moved = true; ev?.cancelable && ev.preventDefault(); d.sh.style.transition = 'none'; d.sh.style.transform = `translateY(${d.dy}px)`; const bg = document.querySelector('.sheet-bg'); if (bg) bg.style.opacity = String(Math.max(.2, 1 - d.dy / 400)); } };
const shEnd = () => { const d = shDrag; shDrag = null; if (!d || !d.moved) return; const bg = document.querySelector('.sheet-bg'); if (d.dy > 90) { d.sh.style.transition = 'transform .2s ease-out'; d.sh.style.transform = 'translateY(110%)'; if (bg) { bg.style.transition = 'opacity .2s'; bg.style.opacity = '0'; } setTimeout(closeSheet, 190); } else { d.sh.style.transition = 'transform .2s ease-out'; d.sh.style.transform = ''; if (bg) bg.style.opacity = ''; } noClickUntil = Date.now() + 350; };
document.addEventListener('touchstart', e => shStart(e.target.closest?.('.sheet'), e.touches[0].clientY, e.target), { passive: true });
document.addEventListener('touchmove', e => { if (shDrag) shMove(e.touches[0].clientY, e); }, { passive: false });
document.addEventListener('touchend', shEnd); document.addEventListener('touchcancel', shEnd);
// Mouse (computers in phone layout): same gesture with pointer events.
document.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') shStart(e.target.closest('.sheet'), e.clientY, e.target); });
document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && shDrag) shMove(e.clientY); });
document.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') shEnd(); });
function menu(id) {
  const w = t(), x = S.listings.find(l => l.id === id); if (!x) return;
  const sold = x.status !== 'active';
  sheet(`<div style="display:flex;align-items:center;gap:14px;padding:6px 6px 14px;border-bottom:1px solid #F0EEEA">${x.photos?.[0] ? `<img src="${esc(x.photos[0])}" alt="" style="width:96px;height:72px;border-radius:10px;object-fit:cover;flex:none">` : ''}<div style="display:flex;flex-direction:column;gap:3px;min-width:0"><b class="price" style="font-size:20px">${esc(fmtPrice(x))}</b><span class="addr" dir="auto">${esc(addrLine(x))}</span><span class="meta">${esc(metaLine(x))}</span></div></div>
  <button class="mi" data-a="m-edit" data-id="${id}">${IC.edit}${esc(w.m_edit)}</button>
  <a class="mi" href="#/post/${id}" data-a="close-sheet-go">${IC.post}<span>${esc(w.m_post)}</span></a>
  ${(() => { const m = bFor(x), he = S.lang === 'he'; return m.length ? `<button class="mi" data-a="b-for" data-id="${id}">${IC.users || IC.eye}<span>${esc(he ? `קונים שמחפשים נכס כזה (${m.length})` : `Buyers looking for this (${m.length})`)}</span></button>` : ''; })()}
  <button class="mi" data-a="view" data-id="${id}">${IC.eye}${esc(w.m_view)}</button>
  <button class="mi" data-a="copy" data-id="${id}">${IC.link}${esc(w.m_copy)}</button>
  ${sold ? `<button class="mi" data-a="m-status" data-id="${id}">${IC.undo}<span>${esc(x.deal === 'rent' ? w.m_activeRent : w.m_activeSale)}<small>${esc(x.deal === 'rent' ? w.m_activeSubRent : w.m_activeSub)}</small></span></button>` : `<button class="mi" data-a="m-status" data-id="${id}">${IC.check}${esc(x.deal === 'rent' ? w.m_rented : w.m_sold)}</button>`}
  ${S.me?.hidden ? `<button class="mi" data-a="hm-off">${IC.eyeOff}<span>${esc(w.hm_menu)}<small>${esc(w.hm_menuSub)}</small></span></button>` : x.publish === false ? `<button class="mi" data-a="m-show" data-id="${id}">${IC.eye}<span>${esc(w.m_show)}<small>${esc(w.m_showSub)}</small></span></button>` : `<button class="mi" data-a="m-hide" data-id="${id}">${IC.eyeOff}<span>${esc(w.m_hide)}</span></button>`}
  <button class="mi danger" data-a="m-del" data-id="${id}">${IC.trash}${esc(w.m_del)}</button>
`);
}
function confirmDel(id) { const w = t(); sheet(`<p style="font-size:17px;line-height:1.5;color:var(--ink);padding:8px 4px 12px">${esc(w.delQ)}</p><button class="btn full" style="min-height:50px;background:var(--red);color:#fff" data-a="m-del-yes" data-id="${id}">${esc(w.del)}</button><button class="btn soft full" style="min-height:50px" data-a="close-sheet">${esc(w.cancel)}</button>`); }

/* ---------- render + routing ---------- */
const app = () => $('#app');
function setLang(l) { S.lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr'; try { localStorage.setItem('ds-lang', l); } catch {} }
const DEPTH = { '': 0, listings: 0, posts: 0, videos: 0, buyers: 0, 'admin-agent': 2, articles: 1, anew: 2, aedit: 2 };
// List photos fade in as they load instead of popping in.
function fadeImgs() { app().querySelectorAll('img.ph, .pthumb img, .lcard > img').forEach(i => { if (i.complete || i.dataset.f) return; i.dataset.f = 1; i.classList.add('fade'); i.addEventListener('load', () => i.classList.add('ld'), { once: true }); i.addEventListener('error', () => i.classList.add('ld'), { once: true }); }); }
// Add a listing: the 'below' cue shows only at the top of the page.
addEventListener('scroll', () => document.documentElement.classList.toggle('scrolled', window.scrollY > 40), { passive: true });
// Computer layout: sidebar on wide screens (CSS shows it from 1100px). Phone layout is unchanged.
function dSide(r) {
  let el = document.getElementById('dside');
  if (!S.session || !S.loaded || !S.me) { if (el) el.remove(); document.documentElement.classList.remove('dsb'); return; }
  if (!el) { el = document.createElement('aside'); el.id = 'dside'; document.body.prepend(el); }
  document.documentElement.classList.add('dsb');
  const w = t(), cur = { listings: 0, '': 0, add: 0, edit: 0, live: 0, drafts: 0, import: 0, posts: 1, post: 1, videos: 2, vnew: 2, vedit: 2, buyers: 3, areas: 3, profile: 4, details: 4, admin: 4, 'admin-agent': 4 }[r || ''] ?? 0;
  const it = [['#/listings', IC.home, w.tabs[0]], ['#/posts', IC.posts, w.tabs[1]], ['#/videos', IC.vid, w.tabs[2]], ['#/buyers', IC.buyers, bw().tab], ['#/profile', IC.user, w.prof_h]];
  const m = S.me, ph = m.headshot_url;
  el.innerHTML = `${swBtn('dbrand')}
  <button class="btn pri full dnew" data-a="dcreate">${IC.plus}${esc(w.d_create)}</button>
  <nav>${it.map(([h, ic, l], k) => `<a href="${h}" ${k === cur ? 'aria-current="page"' : ''}>${ic}<span>${esc(l)}</span></a>`).join('')}</nav>
  <span style="flex:1"></span>
  <a class="dme" href="#/profile">${ph ? `<img src="${esc(ph)}" alt="">` : `<span class="dini">${esc((m.name || '?').trim().charAt(0))}</span>`}<span><b>${esc(m.name || '')}</b><small>${esc(m.office || '')}</small></span></a>`;
}
async function render() {
  document.querySelector('.swm')?.remove();
  closeSheet(); setLang(S.lang);
  const h = location.hash || '#/listings', [, r, id, extra] = h.split('/');
  if (!S.session) { app().innerHTML = vSignup(); return; }
  if (!S.loaded) { app().innerHTML = '<div class="loading"><span class="spin"></span></div>'; return; }
  if (isSiteUser(S.me) && !S.actAs) { app().innerHTML = vSiteUser(); return; }
  if (!isDone(S.me) && r !== 'details') { location.replace('#/details'); return; }
  let html;
  switch (r) {
    case 'details': html = vDetails(!!S.detEdit && isDone(S.me)); break;
    case 'post': html = vPost(id, extra); break;
    case 'add': clearFrom(); if (!S.form || !S.form.isNew) S.form = { ...emptyForm(), isNew: true }; html = vForm(); break;
    case 'edit': { const x = S.listings.find(l => l.id === id); if (!x) { go('#/listings'); return; } if (!S.form || S.form.id !== id) S.form = formFrom(x); html = vForm(); break; }
    case 'live': html = vLive(id, extra); break;
    case 'drafts': html = vDrafts(); break;
    case 'import': if (!(S.lastH || '').startsWith('#/import')) S.imp = null; html = vImport(); break;
    case 'posts': html = vPosts(); break;
    case 'profile': html = vProfile(); break;
    case 'videos': html = vVideos(); break;
    case 'articles': html = vArticles(); break;
    case 'anew': html = vANew(); break;
    case 'aedit': html = vAEdit((id || '').split('?')[0]); break;
    case 'buyers': if (S.lastR !== 'buyers' && !S.keepLt) S.lt = 'b'; S.keepLt = false;
      if (!FAKE && Date.now() - (S.breqAt || 0) > 60000) { S.breqAt = Date.now(); loadBuyers(); } html = vBuyers(); break;
    case 'areas': html = vAreas(); break;
    case 'vnew': html = vVidForm(); break;
    case 'vedit': html = vVidForm(id); break;
    case 'admin': if (!S.admin) { go('#/listings'); return; } if (!S.aAgents) loadAgents(); html = vAdmin(); break;
    case 'admin-agent': if (!S.admin) { go('#/listings'); return; } html = vAdminAgent(id); break;
    default: html = vListings();
  }
  const moved = S.lastH !== h; S.lastH = h; const y = window.scrollY;
  document.documentElement.classList.toggle('dform', r === 'add' || r === 'edit'); document.documentElement.dataset.r = r || 'listings'; S.lastR = r;
  dSide(r);
  app().innerHTML = html;
  if (r === 'aedit') document.querySelectorAll('.arttitle').forEach(artGrow);
  if (moved) {
    // Motion (Yossi 21 Dec): going deeper slides in from the side, going back slides the other way, switching tabs fades.
    const d = DEPTH[r] ?? (r ? 1 : 0), pd = S.lastDepth ?? d; S.lastDepth = d;
    window.scrollTo(0, 0); const m = app().querySelector('main'); if (m) m.classList.add(d > pd ? 'enter-fwd' : d < pd ? 'enter-back' : 'enter-tab');
    // List rows and post tiles arrive one after another (first 8 only, so it stays quick).
    app().querySelectorAll('.lrow, .pthumb, .vrow, .mi').forEach((el, i) => { if (i < 8) { el.style.animationDelay = (60 + i * 35) + 'ms'; el.classList.add('rise'); } });
    S.prevCard = null;
  } else {
    window.scrollTo(0, y);
    // Post maker: the preview blends when style, color, sticker or photos change.
    const pc = app().querySelector('.pprev .pcard');
    if (pc) { const k = pc.innerHTML.length + ':' + pc.className + ':' + pc.getAttribute('style'); if (S.prevCard && S.prevCard !== k) { pc.classList.add('blend'); pc.addEventListener('animationend', () => pc.classList.remove('blend'), { once: true }); } S.prevCard = k; }
  }
  fadeImgs();
  if (r === 'details') checkSlug();
  if (r === 'post') { bindPreview(); prerender(); coach(); }
  if (r === 'live') celebrate(extra !== 'updated' && S.listings.filter(l => !l.is_draft).length === 1);
}
function celebrate(first) {
  if (!first || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; const C = ['#1A66FF', '#16A34A', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
  box.innerHTML = Array.from({ length: 90 }, () => `<i style="left:${Math.random() * 100}%;background:${C[Math.random() * C.length | 0]};animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .5}s;width:${6 + Math.random() * 5}px"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 4000);
}
window.addEventListener('hashchange', () => {
  if (!location.hash.startsWith('#/details')) S.detEdit = false;
  if (!location.hash.startsWith('#/post/')) S.post = null;
  const r = (location.hash.split('/')[1] || ''), F = S.form;
  if (r !== 'add' && r !== 'edit') { if (F && F.is_draft && (F.id || meaningful(F)) && r !== 'live') { clearTimeout(saveTimer); saveDraft(F).then(() => toast(t().savedDraft)); } if (rec) stopRec(true); S.form = null; }
  render();
});

async function copyGooglePhoto(url) {
  try { const r = await fetch(url); if (!r.ok) throw 0; const b = await resize(await r.blob(), 600); const u = await db.upload(`${S.me.id}/profile/${rid()}.jpg`, b); await db.updateMe(S.me.id, { headshot_url: u }); S.me.headshot_url = u; }
  catch { try { await db.updateMe(S.me.id, { headshot_url: url }); S.me.headshot_url = url; } catch {} }
  render();
}
// Lets diradeals.com show "Edit in Dira Studio" on this agent's own listings. Not a sign-in: editing still needs the Studio login.
function ownerCookie(id) { try { if (!/diradeals\.com$/.test(location.hostname)) return; document.cookie = `dd_agent=${id || ''}; domain=.diradeals.com; path=/; max-age=${id ? 31536000 : 0}; secure; samesite=lax`; } catch {} }
async function loadAll(as) {
  const self = S.session.user.id, uid = as || self; S.actAs = as || null;
  const [me, pl, ls] = await Promise.all([db.me(uid), S.cities.length ? null : db.places(), db.listings(uid)]);
  S.me = me; if (pl) { S.cities = pl.cities; S.hoods = pl.hoods; } S.listings = ls;
  try { S.posts = await db.posts(uid); } catch (e) { console.error(e); S.posts = []; }
  try { S.videos = await db.videos(uid); } catch (e) { console.error(e); S.videos = []; }
  try { S.arts = await db.articles(uid); } catch (e) { console.error(e); S.arts = []; }
  try { S.admin = await db.isAdmin(self); S.queue = S.admin ? await db.reviewQueue() : []; } catch { S.admin = false; S.queue = []; }
  if (as && !S.admin) return loadAll();
  if (S.admin) { try { S.aq = await db.adminQueue(); } catch (e) { console.error(e); S.aq = null; } try { S.ar = await db.adminRequests(); } catch (e) { console.error(e); S.ar = null; } }
  const gm = as ? {} : S.session.user.user_metadata || {};
  if (!S.me.name && (gm.full_name || gm.name)) S.me.name = gm.full_name || gm.name; // prefill from Google; saved with Your details
  const pic = gm.avatar_url || gm.picture;
  if (!S.me.headshot_url && pic && !FAKE) copyGooglePhoto(pic.replace(/=s\d+-c$/, '=s600-c'));
  S.events = await db.events(ls.filter(x => !x.is_draft).map(x => x.id));
  const rh = S.me.req_hoods || []; S.areas = { mode: rh.length ? 'some' : 'all', hoods: [...rh] };
  loadBuyers();
  if (!as) ownerCookie(isSiteUser(S.me) ? null : self);
  S.loaded = true;
}
async function onSession(s) {
  const had = S.session?.user?.id; S.session = s;
  if (!s) { ownerCookie(null); S.loaded = false; S.me = null; S.listings = []; render();
    // "Continue with Google" on diradeals.com/login (agent chosen): start Google right away, once (31 Dec).
    try { if (new URLSearchParams(location.search).get('signin') === 'google' && !sessionStorage.getItem('ds-autog')) { sessionStorage.setItem('ds-autog', '1'); db.google().catch(() => {}); } } catch {}
    return; }
  if (had === s.user.id && S.loaded) return;
  S.loaded = false; render();
  try { await loadAll(); } catch (e) { console.error(e); toast(t().err); }
  if (location.hash.includes('access_token') || location.search.includes('code=')) history.replaceState(null, '', location.pathname + (FAKE ? '?fake' : '') + (fromSite() && isDone(S.me) ? '#/add' : '#/listings'));
  render();
}

/* ---------- details logic ---------- */
let slugTimer;
async function checkSlug() {
  const inp = $('#slug'), out = $('[data-slug-state]'); if (!inp || !out) return;
  const v = inp.value.trim().toLowerCase(); if (inp.value !== v) inp.value = v; const u = $('[data-slug-url]'); if (u) u.textContent = 'diradeals.com/' + v;
  clearTimeout(slugTimer); out.innerHTML = '';
  if (!v) return;
  if (!/^[a-z0-9]([a-z0-9-]{1,28})[a-z0-9]$/.test(v) || v.includes('--')) { out.innerHTML = `<span class="err" style="font-size:12px">${esc(t().badSlug)}</span>`; return; }
  slugTimer = setTimeout(async () => { try { const ok = v === S.me.slug || await db.slugAvailable(v); if ($('#slug')?.value.trim() !== v) return; out.innerHTML = ok ? `<span class="ok">${IC.check}${esc(t().available)}</span>` : `<span class="err" style="font-size:12px">${esc(t().taken)}</span>`; } catch {} }, 350);
}
async function saveDetails() {
  const f = $('[data-form="details"]'), w = t(), err = $('[data-err]'), btn = $('[data-a="save-details"]');
  const v = k => (f.elements[k]?.value || '').trim();
  const name = v('name'), phone = v('phone'), office = v('office'), slug = v('slug').toLowerCase();
  const fail = m => { document.querySelectorAll('details.esec').forEach(d => { d.open = true; }); err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center' }); };
  if (!name) return fail(w.needName);
  if (phone.replace(/\D/g, '').length < 9) return fail(w.needPhone);
  if (!office) return fail(w.needOffice);
  const lic = v('license_no').replace(/\s|-/g, '');
  if (!lic && !S.admin) return fail(w.licReq);
  if (lic && !/^\d{5,9}$/.test(lic)) return fail(w.licBad);
  const needLic = !!lic && !(S.me.verified && S.me.license_no === lic);
  btn.disabled = true;
  let licRes = null;
  if (needLic) {
    btn.textContent = w.licChecking;
    try { licRes = await db.checkLicense(lic); } catch (e) { console.error(e); licRes = { error: true }; }
    btn.textContent = S.detEdit ? w.save : w.create;
    if (licRes.error) { btn.disabled = false; return fail(w.licErr); }
    if (!licRes.found) { btn.disabled = false; S.licNF = lic; (S.det ||= {}).license_no = lic; render(); $('#lic')?.scrollIntoView({ block: 'center' }); return; }
    S.licNF = null;
    const yes = await licSheet(licRes, lic); closeSheet();
    if (!yes) { btn.disabled = false; const i = $('#lic'); i?.focus(); i?.select(); return; }
    try { const r = await db.confirmLicense(lic); if (!r?.found) { btn.disabled = false; return fail(w.licErr); } Object.assign(S.me, { verified: true, license_no: lic, license_name: r.name, license_city: r.city }); }
    catch (e) { console.error(e); btn.disabled = false; return fail(w.licErr); }
    nameCheck(name, licRes.name);
  }
  try {
    const extra = S.detEdit ? { bio_en: v('bio_en') || null, bio_he: v('bio_he') || null, whatsapp: v('whatsapp') || null, languages: ['en', 'he', 'fr', 'ru', 'es', 'am'].filter(k => f.elements['lang_' + k]?.checked) } : {};
    if (S.detEdit) {
      extra.specialties = [...document.querySelectorAll('.abspec .chip[aria-pressed=true]')].map(b => b.dataset.v);
      const qa = [0, 1, 2].map(i => (document.getElementById('ab-q' + i)?.value || '').trim().slice(0, 280)); extra.qa = qa.some(Boolean) ? qa : [];
      SOC.forEach(k => { const x = document.getElementById('soc-' + k); if (x) extra[k] = x.value.trim().slice(0, k === 'gbp' ? 500 : 200) || null; });
    }
    await db.updateMe(S.me.id, { name, phone, office, ...extra });
    if (slug && slug !== S.me.slug) { try { S.me.slug = await db.claimSlug(slug); } catch (e) { btn.disabled = false; return fail(/taken/.test(e.message) ? w.taken : w.badSlug); } }
    Object.assign(S.me, { name, phone, office, ...extra }); S.det = null;
    const wasNew = !S.detEdit; S.detEdit = false;
    S.form = null; const fs = wasNew && fromSite(); if (fs) clearFrom(); go(wasNew ? (fs ? '#/add' : '#/listings') : '#/profile'); if (!wasNew) toast(w.saved);
  } catch (e) { console.error(e); btn.disabled = false; fail(w.err); }
}
async function nameCheck(typed, official) {
  if (!typed || !official || (FAKE && !window.__aiFake)) return;
  try { const r = await ai({ mode: 'namecheck', typed, official }); if (r && r.same && r.same !== 'yes') await db.flagName(r.same, typed); } catch (e) { console.error(e); }
}
function cropSheet(file) {
  const w = t(), url = URL.createObjectURL(file), C = { x: 0, y: 0, z: 1, base: 1, img: null };
  sheet(`<h2 style="font-size:20px;font-weight:600;color:var(--ink);text-align:center;padding:4px 0 10px">${esc(w.cropH)}</h2><div class="crop" data-crop><img alt="" src="${url}"></div><input type="range" min="1" max="3" step="0.01" value="1" data-cropz style="width:100%;margin:16px 0 6px;accent-color:var(--blue)"><button class="btn pri big full" data-a="crop-done">${esc(w.done)}</button><button class="btn soft full" style="min-height:48px" data-a="close-sheet">${esc(w.cancel)}</button>`);
  const box = $('[data-crop]'), img = box.querySelector('img'), R0 = 260;
  const draw = () => { const s = C.base * C.z, iw = img.naturalWidth * s, ih = img.naturalHeight * s; C.x = Math.max(Math.min(C.x, (iw - R0) / 2), -(iw - R0) / 2); C.y = Math.max(Math.min(C.y, (ih - R0) / 2), -(ih - R0) / 2); img.style.width = iw + 'px'; img.style.height = ih + 'px'; img.style.transform = `translate(calc(-50% + ${C.x}px), calc(-50% + ${C.y}px))`; };
  img.onload = () => { C.base = R0 / Math.min(img.naturalWidth, img.naturalHeight); draw(); };
  let p = null;
  box.onpointerdown = e => { p = { x: e.clientX, y: e.clientY, cx: C.x, cy: C.y }; box.setPointerCapture(e.pointerId); };
  box.onpointermove = e => { if (!p) return; C.x = p.cx + e.clientX - p.x; C.y = p.cy + e.clientY - p.y; draw(); };
  box.onpointerup = () => { p = null; };
  $('[data-cropz]').oninput = e => { C.z = +e.target.value; draw(); };
  S.crop = async () => {
    const out = 600, s = C.base * C.z, k = out / R0, c = document.createElement('canvas'); c.width = c.height = out;
    const g = c.getContext('2d'), iw = img.naturalWidth * s * k, ih = img.naturalHeight * s * k;
    g.drawImage(img, out / 2 - iw / 2 + C.x * k, out / 2 - ih / 2 + C.y * k, iw, ih);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88)); URL.revokeObjectURL(url); closeSheet(); return blob;
  };
}
async function uploadHeadshot(file) {
  try { const b = file; const url = await db.upload(`${S.me.id}/profile/${rid()}.jpg`, b); await db.updateMe(S.me.id, { headshot_url: url }); S.me.headshot_url = url; render(); } catch (e) { console.error(e); toast(t().err); }
}

/* ---------- listing form logic ---------- */
let saveTimer, saving = Promise.resolve();
function rowFromForm(F) {
  const num = v => v === '' || v == null ? null : Number(String(v).replace(/[^\d.]/g, '')) || (String(v).trim() === '0' ? 0 : null);
  const noFloor = NO_FLOOR.includes(F.property_type), garden = F.property_type === 'garden';
  const r = {
    deal: F.deal, property_type: F.property_type || 'flat', price: num(F.price), price_hidden: !!F.price_hidden, rooms: num(F.rooms), size_sqm: num(F.size_sqm) && Math.round(num(F.size_sqm)),
    floor: noFloor ? null : garden ? 0 : F.floor === '' ? null : Math.round(Number(F.floor)) || 0,
    city_id: F.city_id ? +F.city_id : (S.hoods.find(h => h.id == F.neighborhood_id)?.city_id ?? null), neighborhood_id: F.neighborhood_id ? +F.neighborhood_id : null, street: F.street.trim() || null, house_no: F.house_no.trim() || null,
    features: F.features.filter(k => FEAT_KEYS.includes(k) && !COL_FEATS.includes(k) && (!RENT_ONLY.includes(k) || F.deal === 'rent')), exclusive: !!F.exclusive, ready_now: !!F.ready_now, parking: F.parking || null,
    photos: F.photos, main_photo_url: F.photos[0] || null, lang: S.lang, headline: F.headline.trim() || null, description: F.description.trim() || null,
    entry_date: /^\d{4}-\d{2}$/.test(F.entry_date || '') ? F.entry_date + '-01' : null, condition: F.condition || null, balcony_sqm: num(F.balcony_sqm) == null ? null : Math.round(num(F.balcony_sqm)), garden_sqm: num(F.garden_sqm) == null ? null : Math.round(num(F.garden_sqm)),
    air_dirs: (F.air_dirs || []).length ? F.air_dirs : null, parking_type: F.parking_type || null, arnona: num(F.arnona) == null ? null : Math.round(num(F.arnona)), vaad: num(F.vaad) == null ? null : Math.round(num(F.vaad))
  };
  r['title_' + S.lang] = r.headline; r['description_' + S.lang] = r.description;
  return r;
}
const meaningful = F => !!(F.price || F.rooms || F.street || F.photos.length || F.description || F.headline || F.neighborhood_id);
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
  return S.listings.find(x => x.id !== F.id && !x.is_draft && ((F.street && norm(x.street) && norm(x.street) === norm(F.street) && !(F.house_no && x.house_no && norm(F.house_no) !== norm(x.house_no))) || (F.rooms && F.price && +x.rooms === +F.rooms && +x.price === +String(F.price).replace(/\D/g, '') && (!F.neighborhood_id || x.neighborhood_id == F.neighborhood_id)) || (F.photos[0] && x.photos?.[0] === F.photos[0]))) || null;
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
const FT_MAP = { safe: 'safe_room', storage: 'storage', elevator: 'elevator', shabbat: 'shabbat_elevator', sukkah: 'sukkah_balcony', balcony: 'balcony', garden: 'garden', ac: 'ac', renovated: 'renovated', view: 'view', accessible: 'accessible', furnished: 'furnished' };
function matchPlace(txt, list) { if (!txt) return null; const n = s => (s || '').toLowerCase().replace(/[׳'"״\s.-]/g, ''); const q = n(txt); return list.find(p => n(p.name_en) === q || n(p.name_he) === q) || list.find(p => (n(p.name_en) && q.includes(n(p.name_en))) || (n(p.name_he) && q.includes(n(p.name_he)))) || null; }
function applyAI(o) {
  const F = S.form;
  if (o.deal === 'rent') F.deal = 'rent'; else if (o.deal && o.deal !== 'unknown') F.deal = 'sale';
  if (o.ptype && PT_MAP[o.ptype]) F.property_type = PT_MAP[o.ptype];
  if (o.price != null) F.price = o.price; if (o.rooms != null) F.rooms = o.rooms; if (o.sqm != null) F.size_sqm = o.sqm;
  if (o.floor != null && /^\d+/.test(o.floor)) F.floor = parseInt(o.floor, 10);
  const city = matchPlace(o.city, S.cities), hood = matchPlace(o.hood, S.hoods.filter(h => !city || h.city_id === city.id));
  if (hood) { F.neighborhood_id = hood.id; F.city_id = hood.city_id; } else if (city) F.city_id = city.id;
  if (o.street) { const m = /^(.*[^\d\s])\s+(\d+[A-Za-zא-ת]?)$/.exec(o.street.trim()); if (m && !F.house_no) { F.street = m[1]; F.house_no = m[2]; } else F.street = o.street; }
  (o.feats || []).forEach(k => { if (k === 'parking') F.parking = F.parking || 1; else if (k === 'exclusive') F.exclusive = true; else if (k === 'immediate') F.ready_now = true; else if (FT_MAP[k] && !F.features.includes(FT_MAP[k])) F.features.push(FT_MAP[k]); });
  if (o.parkings > 1) F.parking = Math.min(o.parkings, 3);
  if (o.deal === 'new' && /בלעדי|exclusiv/i.test(F.aiText)) F.exclusive = true;
  if (o.headline && !F.headline) F.headline = o.headline.slice(0, 60);
  if (o.desc && !F.description) F.description = o.desc;
  F.filled = true; F.dup = findDup(F);
}
const foundNothing = o => o.price == null && o.rooms == null && o.sqm == null && !o.street && !o.hood && !o.city && !o.ptype;
async function fillAI(extra = {}) {
  const F = S.form, txt = F.aiText.trim();
  if (!txt && !extra.images) return;
  F.busy = 'ai'; F.aiMsg = ''; F.filled = false; render();
  try {
    const url = /^https?:\/\/\S+$/.test(txt) ? txt : null;
    const o = await ai({ v: 4, ...(url ? { url } : extra.images ? { images: extra.images, text: txt } : { text: txt }) });
    if (foundNothing(o)) F.aiMsg = extra.images ? t().aiNoneImg : t().aiNoneTxt; else applyAI(o);
  } catch (e) { F.aiMsg = e.code === 'blocked' ? t().aiBlocked : t().aiFail; }
  F.busy = ''; if (S.form === F) { render(); scheduleSave(); if (F.filled && !F.photos.length) setTimeout(() => { const a = document.querySelector('.photos'); a?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); a?.querySelector('.pt.add')?.classList.add('nudge'); }, 250); }
}
let rec;
async function startRec() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast(t().micNo);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const chunks = []; const mr = new MediaRecorder(stream);
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const r0 = rec = { mr, stream, t0: Date.now(), cancel: false, timer: setTimeout(() => stopRec(), 120000) };
    mr.onstop = async () => { stream.getTracks().forEach(x => x.stop()); r0.ac?.close().catch(() => {}); const F = S.form; if (!F) return; if (r0.cancel) { F.busy = ''; return render(); } F.busy = 'ai'; render();
      try { const audio = await toDataUrl(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); const r = await ai({ mode: 'audio', audio }); let tx = (r.text || '').trim(); tx = tx.charAt(0).toUpperCase() + tx.slice(1); F.aiText = (F.aiText ? F.aiText + '\n' : '') + tx; F.busy = ''; await fillAI(); } catch { F.busy = ''; F.aiMsg = t().aiFail; render(); } };
    mr.start(); S.form.busy = 'rec'; render();
    try { const AC = window.AudioContext || window.webkitAudioContext; r0.ac = new AC(); const an = r0.ac.createAnalyser(); an.fftSize = 256; r0.ac.createMediaStreamSource(stream).connect(an); r0.an = an; } catch {}
    const tick = () => { if (rec !== r0) return; const cv = $('[data-wave]'), tm = $('[data-rectime]'); const sec = Math.floor((Date.now() - r0.t0) / 1000); if (tm) tm.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      if (cv && r0.an) { const g = cv.getContext('2d'), d = new Uint8Array(r0.an.frequencyBinCount); r0.an.getByteFrequencyData(d); g.clearRect(0, 0, cv.width, cv.height); const n = 28, bw = cv.width / n; g.fillStyle = '#DC2626'; for (let i = 0; i < n; i++) { const v = d[Math.floor(i * d.length / n / 1.6)] / 255, h = Math.max(4, v * cv.height); g.beginPath(); g.roundRect ? g.roundRect(i * bw + 2, (cv.height - h) / 2, bw - 4, h, 3) : g.rect(i * bw + 2, (cv.height - h) / 2, bw - 4, h); g.fill(); } }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  } catch { toast(t().micNo); }
}
function stopRec(cancel) { if (!rec) return; const r0 = rec; r0.cancel = !!cancel; clearTimeout(r0.timer); rec = null; r0.mr.state !== 'inactive' ? r0.mr.stop() : r0.stream.getTracks().forEach(x => x.stop()); }
function missingOf(F) {
  const r = rowFromForm(F), M = {};
  if (r.price == null) M.price = 1; if (r.rooms == null) M.rooms = 1; if (r.size_sqm == null) M.size = 1;
  if (FLOOR_REQ.includes(r.property_type) && r.floor == null) M.floor = 1;
  if (!r.city_id) M.city = 1; else if (S.hoods.some(h => h.city_id === r.city_id) && !r.neighborhood_id) M.hood = 1;
  if (!r.street) M.street = 1; if (!F.photos.length) M.photos = 1;
  return M;
}
async function publish() {
  const F = S.form, w = t(); clearTimeout(saveTimer); await saving;
  const M = missingOf(F), r = rowFromForm(F);
  if (Object.keys(M).length) { F.missing = M; render(); setTimeout(() => ($('.inp.bad') || $('.ferr'))?.scrollIntoView({ block: 'center', behavior: 'smooth' })); return; }
  F.missing = null;
  if (!F.dupOk && (F.dup = findDup(F))) { render(); return; }
  const wasDraft = F.is_draft; F.busy = 'pub'; render();
  try {
    const was = F.id ? S.listings.find(l => l.id === F.id) : null;
    const row = { ...r, is_draft: false, publish: was && !was.is_draft && was.publish === false ? false : true }; // a hidden listing stays hidden when edited
    const x = F.id ? await db.update(F.id, row) : await db.insert({ ...row, agent_id: S.me.id });
    replaceListing(x);
    if (F.video) {
      try {
        const old = S.videos.filter(v => v.listing_id === x.id && v.kind === 'listing'), key = rid(), ext = F.video.blob.type.includes('mp4') ? 'mp4' : F.video.blob.type.includes('quicktime') ? 'mov' : 'webm';
        const url = await db.uploadVideo(`${S.me.id}/${key}.${ext}`, F.video.blob), poster = F.video.posterBlob ? await db.uploadVideo(`${S.me.id}/${key}.jpg`, F.video.posterBlob).catch(() => null) : null;
        const v = await db.insertVideo({ agent_id: S.me.id, kind: 'listing', lang: S.lang, listing_id: x.id, url, poster_url: poster, duration_s: Math.round(F.video.dur || 0), title: addrLine(x), on_page: true, on_listing: true, home_status: 'none' });
        for (const o of old) await db.removeVideo(o.id).catch(() => {});
        S.videos = [v, ...S.videos.filter(q => !old.includes(q))];
      } catch (e) { console.error(e); toast(w.err); }
    }
    const forPost = F.forPost, back = S.backTo; S.form = null; S.backTo = null;
    if (!S.events.length) S.events = await db.events(S.listings.filter(l => !l.is_draft).map(l => l.id));
    if (forPost) { go('#/post/' + x.id); return; }
    if (back) { go(back); return; }
    go('#/live/' + x.id + (wasDraft ? '' : '/updated'));
  } catch (e) { console.error(e); F.busy = ''; render(); toast(w.err); }
}
async function setStatus(id) {
  const x = S.listings.find(l => l.id === id), active = x.status === 'active';
  try { replaceListing(await db.update(id, { status: active ? (x.deal === 'rent' ? 'rented' : 'sold') : 'active' })); closeSheet(); render(); toast(active ? (x.deal === 'rent' ? t().markedRented : t().markedSold) : (x.deal === 'rent' ? t().markedActiveRent : t().markedActive), 2600, active ? { label: t().undo, fn: () => setStatus(id) } : null); } catch (e) { console.error(e); toast(t().err); }
}
async function delListing(id) {
  const x = S.listings.find(l => l.id === id);
  try { await db.remove(id); await db.unload((x.photos || []).map(pathOf).filter(Boolean)).catch(() => {}); S.listings = S.listings.filter(l => l.id !== id); closeSheet(); render(); toast(t().deleted); } catch (e) { console.error(e); toast(t().err); }
}
function openSite(x) { if (x.is_draft || x.publish === false || x.status === 'hidden') return toast(t().soonSite, 3600); window.open(listingUrl(x), '_blank', 'noopener'); }

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  if (Date.now() < noClickUntil) { e.preventDefault(); return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id, F = S.form;
  const handled = {
    'close-sheet': () => closeSheet(true), 'close-sheet-go': () => closeSheet(),
    'p-kind': () => { S.post.P.kind = el.dataset.v; render(); }, 'p-style': () => { S.post.P.style = el.dataset.v; render(); },
    'p-stsheet': () => { const P = S.post.P, w = t(); sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 4px 14px">${esc(w.p_stickers)}</h2><div class="stgrid">${stickersFor(P.lang).map(k => `<button class="sttile" aria-pressed="${P.sticker === k}" data-a="p-st" data-v="${k}"><img src="stickers/${k}-${P.lang}.svg" alt="" style="width:${(72 / (ST_FILL[k] || 1)).toFixed(1)}%"></button>`).join('')}</div>`); },
    'p-st': () => { const P = S.post.P, v = el.dataset.v; closeSheet(); P.sticker = v; P.stPos ||= {}; P.stPos[P.kind] = stCenter(v); render(); setTimeout(() => coach('st'), 60); },
    'p-photo': () => { const P = S.post.P, u = el.dataset.v, i = P.photos.indexOf(u); if (i >= 0) { if (P.photos.length > 1) P.photos.splice(i, 1); } else if (P.photos.length < 4) P.photos.push(u); else return toast(t().p_photosHelp); render(); },
    'p-bg': () => { S.post.P.bg = el.dataset.v; render(); }, 'p-tag': () => { S.post.P.tag = el.dataset.v; render(); },
    'p-font': () => { S.post.P.font = +el.dataset.v; render(); },
    'p-lang': () => { const P = S.post.P, x = S.listings.find(l => l.id === S.post.listingId); if (P.lang === el.dataset.v) return; P.lang = el.dataset.v; if (P.sticker && !stickersFor(P.lang).includes(P.sticker)) P.sticker = null; P.caption = postCaption(x, P.lang); render(); },
    'p-translate': () => postTranslate(), 'p-capedit': () => { S.post.capEdit = !S.post.capEdit; render(); },
    'p-keep': () => postKeep(), 'p-out': () => postOut(), 'p-go': () => { const k = el.dataset.v; closeSheet(); postDeliver(k); }, 'p-editL': () => { S.backTo = location.hash; S.form = null; go('#/edit/' + id); },
    'p-del': () => sheet(`<p style="font-size:17px;line-height:1.5;color:var(--ink);padding:8px 4px 12px">${esc(t().p_delQ)}</p><button class="btn full" style="min-height:50px;background:var(--red);color:#fff" data-a="p-del-yes">${esc(t().p_delete)}</button><button class="btn soft full" style="min-height:48px" data-a="close-sheet">${esc(t().cancel)}</button>`),
    'p-del-yes': async () => { try { await db.removePost(S.post.postId); S.posts = S.posts.filter(p => p.id !== S.post.postId); S.post = null; closeSheet(); go('#/posts'); } catch (e) { toast(t().err); } }, menu: () => menu(id), 'm-edit': () => { closeSheet(); go('#/edit/' + id); }, 'm-status': () => setStatus(id), 'm-del': () => confirmDel(id),
    'm-hide': async () => { closeSheet(); try { const y = await db.update(id, { publish: false }); S.listings = S.listings.map(l => l.id === id ? y : l); render(); toast(t().hidOk); } catch (e) { console.error(e); toast(t().err); } },
    'm-show': async () => { closeSheet(); try { const y = await db.update(id, { publish: true }); S.listings = S.listings.map(l => l.id === id ? y : l); render(); toast(t().shownOk); } catch (e) { console.error(e); toast(t().err); } },
    'hm-ask': () => { const w = t(); sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 8px;color:var(--ink)">${esc(w.hm_q)}</h2><p class="help" style="font-size:15px;margin:0 2px 16px">${esc(w.hm_p)}</p><div style="display:flex;flex-direction:column;gap:10px"><button class="btn pri big full" data-a="hm-on">${esc(w.hm_yes)}</button><button class="btn soft full" style="min-height:50px" data-a="close-sheet">${esc(w.cancel)}</button></div>`); },
    'hm-on': async () => { closeSheet(); try { await db.updateMe(S.me.id, { hidden: true }); S.me.hidden = true; render(); toast(t().hm_okOn); } catch (e) { console.error(e); toast(t().err); } },
    'hm-off': async () => { closeSheet(); try { await db.updateMe(S.me.id, { hidden: false }); S.me.hidden = false; render(); toast(t().hm_okOff); } catch (e) { console.error(e); toast(t().err); } }, 'm-del-yes': () => delListing(id),
    view: () => openSite(S.listings.find(l => l.id === id)), copy: () => copy(utm(listingUrl(S.listings.find(l => l.id === id)), 'share')),
    drafts: () => go('#/drafts'),
    'imp-create': () => importCreate(),
    'add-menu': () => { const w = t(); sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 4px 12px">${esc(w.i_addH)}</h2><div style="display:flex;flex-direction:column;gap:10px"><a class="card opt" href="#/add">${IC.plus}<span><b>${esc(w.add_one)}</b><small>${esc(w.add_oneP)}</small></span></a><a class="card opt" href="#/import">${I('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M4 9h16M4 15h16M10 3v18"/>', 22)}<span><b>${esc(w.add_sheet)}</b><small>${esc(w.add_sheetP)}</small></span></a></div>`); },
    'f-deal': () => { S.filter.deal = el.dataset.v; render(); }, 'go-attn': () => { S.filter.deal = 'attn'; render(); }, manual: () => { S.form.manual = true; render(); }, 'ai-open': () => { S.form.aiOpen = true; render(); },
    'b-f': () => { S.bf = el.dataset.v; render(); }, 'ad-tab': () => { S.adTab = el.dataset.v; render(); }, 'inv-new': () => { const he = S.lang === 'he'; sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 4px">${esc(he ? 'הזמנה חדשה' : 'New invite')}</h2><p class="help" style="margin:0 2px 12px">${esc(he ? 'יוצר קישור אישי לסוכן. כשהוא נרשם דרכו, הוא מסומן כסוכן מייסד.' : 'Makes a personal link for the agent. When they sign up through it, they become a founding agent.')}</p>
      <div class="fld"><label class="lbl">${esc(he ? 'שם הסוכן' : "Agent's name")}</label><input class="inp" value="${esc(he ? 'נועה לוי' : 'Noa Levi')}"></div>
      <div class="fld"><label class="lbl">${esc(he ? 'טלפון' : 'Phone')}</label><input class="inp" dir="ltr" value="052-555-0142"></div>
      <div class="fld"><label class="lbl">${esc(he ? 'משרד' : 'Office')} <span class="opt">${esc(he ? 'רשות' : 'Optional')}</span></label><input class="inp" value=""></div>
      <div class="fld"><label class="lbl">${esc(he ? 'מי הכיר' : 'Introduced by')} <span class="opt">${esc(he ? 'רשות' : 'Optional')}</span></label><input class="inp" placeholder="${esc(he ? 'לדוגמה: משה, יועץ משכנתאות' : 'e.g. Moshe, mortgage broker')}"></div>
      <label class="invchk"><input type="checkbox" checked> ${esc(he ? 'מקום של סוכן מייסד' : 'Founding agent spot')}</label>
      <button class="btn pri big full" style="margin-top:8px">${esc(he ? 'יצירת הזמנה' : 'Create invite')}</button>`); }, 'ad-af': () => { S.adAf = el.dataset.v; render(); },
    'ad-remind': async () => { try { await db.adminReqAct('remind', +id); S.ar = await db.adminRequests() ?? S.ar; render(); toast(S.lang === 'he' ? 'התזכורת נשלחה' : 'Reminder sent'); } catch (e) { console.error(e); toast(t().err); } },
    'ad-mdis': async () => { try { await db.adminReqAct('dismiss_mail', +id); if (S.ar) S.ar.mail_fails = (S.ar.mail_fails || []).filter(m => m.id !== +id); render(); } catch (e) { console.error(e); toast(t().err); } },
    'l-tab': () => { S.lt = el.dataset.v; render(); }, 'b-for': () => { closeSheet(); S.lt = 'b'; S.bf = 'all'; S.bForId = el.dataset.id; go('#/buyers'); }, 'b-for-x': () => { S.bForId = null; render(); }, 'go-sellers': () => { S.lt = 's'; S.keepLt = true; go('#/buyers'); }, 'go-buyers': () => { S.lt = 'b'; S.bForId = null; go('#/buyers'); }, 'plan-sheet': () => planSheet(),
    's-offer': () => sellOfferSheet(id), 's-go': async () => { const r = S.sell.find(x => x.id === id), kind = (document.querySelector('input[name=skind]:checked') || {}).value || 'buyer', note = (document.getElementById('snote') || {}).value || ''; el.disabled = true;
      if (!FAKE) { try { await db.contactSeller(id, kind, note, S.actAs || undefined); } catch (e) { console.error(e); el.disabled = false; toast(/full/.test(e.message) ? (S.lang === 'he' ? 'חמישה סוכנים כבר פנו לבעלי הנכס הזה.' : 'Five agents already got in touch with this owner.') : t().err); return; } }
      if (r) { r.st = 'offered'; r.kind = kind; r.off = (r.off || 0) + 1; r.mine = { en: 'Just now', he: 'עכשיו' }; } closeSheet(); render(); toast(SW().oSent); if (!FAKE) loadSellers(); },
    // Give Pro (Yossi 31 Dec 22:45): fixed lengths from today, or no end date. No date picker.
    'ad-pro': () => { const he = S.lang === 'he', a = S.aAgent?.agent || {}, iso = x => x.toISOString().slice(0, 10);
      const ops = PRO_LEN(he).map(([v, l]) => [v, l, v === 'none' ? (he ? 'עד שתסירו' : 'Until you remove it') : (he ? 'עד ' : 'Until ') + proUntil(v).toLocaleDateString(he ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })]);
      const pick = a.plan === 'member' && !a.plan_until ? 'none' : '3m';
      sheet(`<h2 style="font-size:20px;font-weight:600;margin:2px 2px 4px;color:var(--ink)">${esc(he ? 'מתן פרו ל' + (a.name || '') : 'Give Pro to ' + (a.name || ''))}</h2><p class="help" style="margin:0 2px 12px">${esc(he ? 'לכמה זמן? נספר מהיום. אפשר תמיד לשנות או להסיר.' : 'For how long? Counted from today. You can always change it or remove it.')}</p>
      <div class="propt">${ops.map(([v, l, sub]) => `<label class="radio"><input type="radio" name="prop" value="${v}" ${v === pick ? 'checked' : ''}><span><b>${esc(l)}</b><small>${esc(sub)}</small></span></label>`).join('')}</div>
      <button class="btn pri big full" style="margin-top:12px" data-a="ad-pro-go">${esc(he ? 'שמירה' : 'Save')}</button>`); },
    'ad-pro-go': async () => { const a = S.aAgent?.agent; if (!a) return; const v = (document.querySelector('input[name=prop]:checked') || {}).value || '3m';
      const until = v === 'none' ? null : (() => { const d = proUntil(v); d.setHours(23, 59, 0, 0); return d.toISOString(); })();
      try { await db.adminSetPlan(a.id, 'member', until); } catch (e) { console.error(e); toast(t().err); return; } a.plan = 'member'; a.plan_until = until; closeSheet(); render(); toast(t().saved); },
    'ad-pro-off': async () => { const a = S.aAgent?.agent; if (!a) return; try { await db.adminSetPlan(a.id, 'free'); } catch (e) { console.error(e); toast(t().err); return; } a.plan = 'free'; a.plan_until = null; render(); toast(t().saved); },
    'ad-sendas': () => { const he = S.lang === 'he', L = (S.aAgents || []).filter(a => a.listings && !a.suspended); sheet(`<h2 style="font-size:20px;font-weight:600;margin:2px 2px 4px;color:var(--ink)">${esc(he ? 'שליחת נכסים בתור סוכן' : 'Send homes as an agent')}</h2><p class="help" style="margin:0 2px 10px">${esc(he ? 'בחרו סוכן. Dira Studio ייפתח בחשבון שלו, בלשונית הלידים.' : "Pick an agent. Dira Studio opens in their account, on the Leads tab.")}</p><div class="card" style="overflow:hidden">${L.map(a => `<button class="mi" data-a="ad-asgo" data-id="${a.id}" style="padding:12px 14px;gap:12px;width:100%;background:none;border:0;text-align:start">${miniAva(a)}<span style="flex:1;min-width:0;display:flex;flex-direction:column"><b style="font-size:16px">${esc(a.name || '')}</b><span style="font-size:14px;color:var(--t3)">${esc(a.office || '')}</span></span></button>`).join('') || `<div style="padding:14px;color:var(--t3)">${esc(he ? 'אין עדיין סוכנים עם נכסים' : 'No agents with listings yet')}</div>`}</div>`); },
    'ad-asgo': async () => { closeSheet(); S.loaded = false; render(); try { await loadAll(id); go('#/buyers'); toast((S.lang === 'he' ? 'עובדים בתור ' : 'Working as ') + (S.me.name || '')); } catch (e) { console.error(e); toast(t().err); await loadAll(); render(); } }, 'b-send': () => { S.bpick = null; bSendSheet(id); },
    'b-pick': () => { const P = S.bpick, i = P.sel.indexOf(id); if (i >= 0) P.sel.splice(i, 1); else P.sel.push(id); bSendSheet(P.id); },
    'b-go': async () => { const r = S.breq.find(q => q.n === S.bpick.id), sel = [...S.bpick.sel], note = document.getElementById('bnote')?.value || ''; el.disabled = true;
      try { await db.sendHomes(r.n, sel, note, S.actAs || undefined); } catch (e) { console.error(e); el.disabled = false; toast(/full/.test(e.message) ? bw().full : t().err); return; }
      if (FAKE) { r.st = 'sent'; r.homes = [...(r.homes || []), ...sel]; r.sent = r.homes.length; r.sentAgo = 'h2'; } else await loadBuyers();
      closeSheet(); render(); toast(bw().sentT); },
    'ar-mode': () => { S.areas.mode = el.dataset.v; render(); }, 'ar-hood': () => { const H = S.areas.hoods, v = +id, i = H.indexOf(v); i >= 0 ? H.splice(i, 1) : H.push(v); render(); }, 'ar-save': async () => { const h = S.areas.mode === 'all' ? [] : [...S.areas.hoods]; try { await db.setAreas(h, S.actAs || undefined); S.me.req_hoods = h; } catch (e) { console.error(e); toast(t().err); return; } go('#/profile'); toast(bw().saved); loadBuyers(); },
    deal: () => { F.deal = el.dataset.v; render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    'md-open': () => { F.mdOpen = true; render(); },
    'md-close': () => { F.mdOpen = false; render(); },
    'md-cond': () => { F.condition = F.condition === el.dataset.v ? '' : el.dataset.v; render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    'md-air': () => { const k = el.dataset.v, A = F.air_dirs || []; F.air_dirs = A.includes(k) ? A.filter(x => x !== k) : [...A, k]; render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    feat: () => { const k = el.dataset.v; if (COL_FEATS.includes(k)) F[k] = el.type === 'checkbox' ? el.checked : !F[k]; else F.features = F.features.includes(k) ? F.features.filter(x => x !== k) : [...F.features, k]; if (el.type !== 'checkbox') el.setAttribute('aria-pressed', String(COL_FEATS.includes(k) ? F[k] : F.features.includes(k))); F.is_draft ? scheduleSave() : (F.dirty = true); },
    more: () => { F.more = true; render(); },
    parking: () => { F.parking = +el.dataset.v; render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    'price-hide': () => {},
    'rec-cancel': () => stopRec(true),
    'ph-del': () => { const [u] = F.photos.splice(+el.dataset.i, 1); render(); F.is_draft ? scheduleSave() : (F.dirty = true); if (F.is_draft && pathOf(u)) db.unload([pathOf(u)]).catch(() => {}); },
    'ph-main': () => { const [u] = F.photos.splice(+el.dataset.i, 1); F.photos.unshift(u); render(); F.is_draft ? scheduleSave() : (F.dirty = true); },
    'more-below': () => { const c = document.querySelector('.photos')?.closest('section'); if (c) window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 76, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
    fill: () => fillAI(), rec: () => startRec(), 'rec-stop': () => stopRec(), 'dup-ok': () => { F.dupOk = true; render(); }, publish: () => publish(), dpublish: () => publish(),
    'logo-del': async () => { try { await db.updateMe(S.me.id, { logo_url: null }); S.me.logo_url = null; render(); } catch { toast(t().err); } },
    'crop-done': async () => { const b = await S.crop(); uploadHeadshot(b); },
    'save-details': () => saveDetails(), 'edit-details': () => { S.detEdit = true; S.edOpen = null; go('#/details'); },
    // Open Your details at one field (Profile rows Bio / Languages).
    'edit-bio': () => { S.detEdit = true; S.edOpen = 'page'; go('#/details'); setTimeout(() => { const d = document.querySelector('details.esec[data-sec="page"]'); d?.scrollIntoView({ block: 'start' }); document.querySelector('[name="bio_en"]')?.focus({ preventScroll: true }); }, 350); },
    'edit-photo': () => { S.detEdit = true; S.edOpen = 'basics'; go('#/details'); },
    'edit-about': () => { S.detEdit = true; S.edOpen = 'about'; go('#/details'); setTimeout(() => { const d = document.querySelector('details.esec[data-sec="about"]'); d?.scrollIntoView({ block: 'start' }); }, 350); },
    'edit-soc': () => { S.detEdit = true; S.edOpen = 'soc'; go('#/details'); setTimeout(() => { const d = document.querySelector('details.esec[data-sec="soc"]'); d?.scrollIntoView({ block: 'start' }); }, 350); },
    'edit-langs': () => { S.detEdit = true; S.edOpen = 'page'; go('#/details'); setTimeout(() => { const d = document.querySelector('details.esec[data-sec="page"]'); d?.scrollIntoView({ block: 'start' }); }, 350); }, 'view-page': () => window.open(`${CFG.site}/${S.lang}/agent/${S.me.slug}`, '_blank', 'noopener'),
    'copy-page': () => copy(utm(pageUrl(), 'share')),
    
    'share-page': async () => { const u = utm(pageUrl(), 'share'); if (navigator.share) { try { await navigator.share({ url: u }); } catch {} } else copy(u); },
    lang: () => { setLang(el.dataset.v); render(); }, signout: async () => { await db.signOut(); location.hash = ''; },
    'become-agent': async () => { el.disabled = true; try { await db.becomeAgent(); S.me.account_type = 'agent'; ownerCookie(S.session.user.id); location.replace('#/details'); render(); } catch (e) { console.error(e); el.disabled = false; toast(t().err); } },
    google: async () => { try { await db.google(); } catch { toast(t().err); } },
    resend: async () => { try { await db.sendLink(S.sent); toast(t().sent_h); } catch { toast(t().err); } }, 'other-email': () => { S.sent = null; render(); },
    post: () => {},
    'v-add': () => vAddSheet(!!el.dataset.intro), 'v-rec': () => { closeSheet(); S.vKind = null; recOpen(); }, 'v-rec-intro': () => { closeSheet(); S.vKind = 'about'; recOpen(); }, 'p-intro': () => { const iv = S.videos.find(v => v.kind === 'about'); if (iv) { S.vf = null; go('#/vedit/' + iv.id); } else { S.vKind = 'about'; recOpen(); } }, 'rec-x': () => recClose(), 'rec-go': () => recToggle(), 'rec-flip': () => { if (R?.mr?.state === 'recording') return; recOpen(R?.facing === 'user' ? 'environment' : 'user'); },
    'w-x': () => { document.querySelectorAll('.vrec').forEach(x => x.remove()); document.body.style.overflow = ''; },
    'v-menu': () => vMenu(id), 'v-watch': () => vWatch(el.dataset.url), 'v-share': () => { closeSheet(); vShare(id); },
    'v-edit': () => { closeSheet(); S.vf = null; go('#/vedit/' + id); },
    'v-del': () => sheet(`<p style="font-size:17px;line-height:1.5;color:var(--ink);padding:8px 4px 12px">${esc(t().v_delQ)}</p><button class="btn full" style="min-height:50px;background:var(--red);color:#fff" data-a="v-del-yes" data-id="${id}">${esc(t().v_del)}</button><button class="btn soft full" style="min-height:48px;margin-top:8px" data-a="close-sheet">${esc(t().cancel || 'Cancel')}</button>`),
    'v-del-yes': async () => { const v = S.videos.find(x => x.id === id); try { await db.removeVideo(id); S.videos = S.videos.filter(x => x.id !== id); const p = [v?.url, v?.poster_url].map(u => u && (u.split('/videos/')[1] || '')).filter(Boolean); db.unloadVideo(p).catch(() => {}); closeSheet(); S.vf = null; go('#/videos'); render(); } catch { toast(t().err); } },
    'v-ok': async () => { try { await db.review(id, true); S.queue = S.queue.filter(v => v.id !== id); S.videos = S.videos.map(v => v.id === id ? { ...v, home_status: 'approved' } : v); render(); } catch { toast(t().err); } },
    'v-no': async () => { try { await db.review(id, false); S.queue = S.queue.filter(v => v.id !== id); S.videos = S.videos.map(v => v.id === id ? { ...v, home_status: 'rejected' } : v); render(); } catch { toast(t().err); } },
    'vf-kind': () => { const D = S.vf; D.kind = el.dataset.v; if (D.kind === 'listing' && D.show == null) D.show = true; if (D.auto) { const x = S.listings.find(l => l.id === D.listing_id); D.title = D.kind === 'about' ? t().v_hiMe((S.me?.name || '').split(' ')[0] || '') : x ? addrLine(x) : ''; } render(); },
    'vf-save': () => vfSave(),
    'vf-lang': () => { S.vf.lang = el.dataset.v; render(); },
    create: () => createSheet(), dcreate: () => createSheet(), 'c-listing': () => { closeSheet(); S.form = null; go('#/add'); }, 'c-post': () => createPost(), 'c-video': () => { closeSheet(); S.vTarget = null; recOpen(); },
    'pick-l': () => { const cb = S.pickCb; closeSheet(); S.pickCb = null; cb && cb(id); },
    pm: () => { e.preventDefault(); postMenu(id); },
    'pm-edit': () => { const p = S.posts.find(q => q.id === id); closeSheet(); go('#/post/' + p.listing_id + '/' + p.id); },
    'pm-share': () => { const p = S.posts.find(q => q.id === id); closeSheet(); S.autoOut = true; go('#/post/' + p.listing_id + '/' + p.id); },
    'pm-listing': () => { const p = S.posts.find(q => q.id === id); closeSheet(); S.backTo = '#/post/' + p.listing_id + '/' + p.id; S.form = null; go('#/edit/' + p.listing_id); },
    'pm-del': () => sheet(`<p style="font-size:17px;line-height:1.5;color:var(--ink);padding:8px 4px 12px">${esc(t().p_delQ)}</p><button class="btn full" style="min-height:50px;background:var(--red);color:#fff" data-a="pm-del-yes" data-id="${id}">${esc(t().p_delete)}</button><button class="btn soft full" style="min-height:48px;margin-top:8px" data-a="close-sheet">${esc(t().cancel || 'Cancel')}</button>`),
    'pm-del-yes': async () => { try { await db.removePost(id); S.posts = S.posts.filter(p => p.id !== id); closeSheet(); render(); } catch { toast(t().err); } },
    'fv-rec': () => { S.vTarget = 'form'; recOpen('environment'); },
    'fv-rm': async () => { const F = S.form; if (F.video) { F.video = null; render(); return; } const v = S.videos.find(q => q.id === id); if (!v) return; try { await db.removeVideo(id); S.videos = S.videos.filter(q => q.id !== id); render(); } catch { toast(t().err); } },
    'vf-pick': () => pickListing(lid => { const D = S.vf; D.listing_id = lid; const x = S.listings.find(l => l.id === lid); if (x && (D.auto || !D.title.trim())) { D.title = addrLine(x); D.auto = true; } render(); }, S.vf?.listing_id),
    'vf-show': () => { S.vf.show = el.dataset.v === '1'; render(); },
    'lic-yes': () => { const d = S.licDone; S.licDone = null; d && d(true); },
    'lic-no': () => { const d = S.licDone; S.licDone = null; d && d(false); },
    'pl-sheet': () => { S.pl = null; plSheet(); },
    'pl-set': async () => { const v = el.dataset.v, inS = !!el.closest('.sheet'); S.pl = { k: v, site: S.pl?.site ?? S.me.website ?? '' }; if (v === 'web') { if (inS) plSheet(); else render(); document.querySelector((inS ? '.sheet ' : '') + '[data-a="pl-set"][data-v="web"]')?.focus({ preventScroll: true }); return; } try { await db.updateMe(S.me.id, { post_link: v }); S.me.post_link = v; S.pl = null; render(); toast(t().saved); } catch (e) { console.error(e); toast(t().err); } },
    'pl-save': async () => { let u = ($('#pl-site')?.value || '').trim(); if (!/^[^\s.]+\.[^\s]{2,}$/.test(u.replace(/^https?:\/\//i, ''))) { $('#pl-site')?.classList.add('bad'); return toast(t().plWebBad); } if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { await db.updateMe(S.me.id, { post_link: 'web', website: u }); Object.assign(S.me, { post_link: 'web', website: u }); S.pl = null; render(); toast(t().saved); } catch (e) { console.error(e); toast(t().err); } },
    'ad-own-ok': () => adminDo('approve_owner', id, true), 'ad-own-no': () => adminDo('reject_owner', id, true),
    'ad-flag': () => adminDo('flag', id, false), 'ad-rdis': () => adminDo('report', id, false),
    'ad-hide': () => adminDo('hide_listing', id, el.dataset.v === '1'),
    'act-as': async () => { S.loaded = false; render(); try { await loadAll(id); go('#/listings'); toast((S.lang === 'he' ? 'עובדים בתור ' : 'Working as ') + (S.me.name || '')); } catch (e) { console.error(e); toast(t().err); await loadAll(); } render(); },
    'act-exit': async () => { S.loaded = false; render(); try { await loadAll(); } catch (e) { console.error(e); toast(t().err); } go('#/admin'); render(); },
    'ad-aw': async () => { el.disabled = true; try { if (!FAKE) { const { data, error } = await sb.rpc('admin_set_aotw', { p_agent: id || null }); if (error) throw error; S.aotw = data; } else S.aotw = id ? { agent_id: id, week: Math.floor((Date.now() + 2 * 3600000 - Date.UTC(2026, 0, 4)) / (7 * 86400000)) } : null; render(); toast(t().saved); } catch (e) { console.error(e); el.disabled = false; toast(t().err); } },
    'soc-open': () => socSheet(),
    'ab-open': () => aboutSheet(), 'lb-open': () => linkSheet(), 'noop': () => {}, 'go-listings': () => go('#/'),
    'ab-sp': () => { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); },
    'ab-save': async () => { const sp = [...document.querySelectorAll('.abspec .chip[aria-pressed=true]')].map(b => b.dataset.v); const qa = [0, 1, 2].map(i => (document.getElementById('ab-q' + i)?.value || '').trim().slice(0, 280)); const f = { specialties: sp, qa: qa.some(Boolean) ? qa : [] }; el.disabled = true; try { await db.updateMe(S.me.id, f); Object.assign(S.me, f); closeSheet(); render(); toast(t().saved); } catch (e) { console.error(e); el.disabled = false; toast(t().err); } },
    'lb-copy': () => { const he = S.lang === 'he', url = `https://diradeals.com/${S.me.slug}`; const txt = el.dataset.v === 'url' ? url : `<a href="${url}" target="_blank" rel="noopener">${he ? 'מצאו אותי ב-Dira Deals' : 'Find me on Dira Deals'}</a>`; navigator.clipboard?.writeText(txt).catch(() => {}); toast(S.lang === 'he' ? 'הועתק' : 'Copied'); },
    'soc-save': async () => { const f = {}; SOC.forEach(k => { const v = (document.getElementById('soc-' + k)?.value || '').trim().slice(0, k === 'gbp' ? 500 : 200); f[k] = v || null; }); el.disabled = true; try { await db.updateMe(S.me.id, f); Object.assign(S.me, f); closeSheet(); render(); toast(t().saved); } catch (e) { console.error(e); el.disabled = false; toast(t().err); } },
    'ad-launch': () => { const he = S.lang === 'he', on = !S.launched; sheet(`<h2 style="font-size:20px;font-weight:600;margin:4px 2px 8px">${esc(on ? (he ? 'להשיק את Dira Deals?' : 'Launch Dira Deals?') : (he ? 'לחזור למצב לפני ההשקה?' : 'Go back to before launch?'))}</h2><p class="help" style="font-size:15px;margin:0 2px 16px">${esc(on ? (he ? 'הנכסים לדוגמה ייעלמו מ-diradeals.com וכל הסוכנים האמיתיים יופיעו בכל האתר. זה לוקח עד דקה.' : 'Sample listings disappear from diradeals.com and every real agent appears across the site. It takes up to a minute.') : (he ? 'diradeals.com יחזור להציג רק נכסים לדוגמה.' : 'diradeals.com goes back to showing only sample listings.'))}</p><div style="display:flex;flex-direction:column;gap:10px"><button class="btn pri big full" data-a="ad-launch-yes">${esc(on ? (he ? 'השקה' : 'Launch') : (he ? 'חזרה' : 'Go back'))}</button><button class="btn ghost big full" data-a="close-sheet">${esc(t().cancel || 'Cancel')}</button></div>`); },
    'ad-launch-yes': async () => { const on = !S.launched; el.disabled = true; try { if (!FAKE) { const { error } = await sb.rpc('admin_set_launched', { p_launched: on }); if (error) throw error; } S.launched = on; closeSheet(); render(); toast(t().saved); } catch (e) { console.error(e); el.disabled = false; toast(t().err); } },
    'ad-susp': () => { if (confirmSusp(id)) return; }, 'ad-unsusp': () => adminDo('suspend', id, false),
    'ad-susp-yes': () => { closeSheet(); adminDo('suspend', id, true); }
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
  if (e.target.dataset?.a === 'p-cap' && S.post) { S.post.P.caption = e.target.value; return; }
  if (e.target.dataset?.a === 'pick-q') { const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('.prow').forEach(r => r.hidden = q && !r.dataset.s.includes(q)); return; }
  if (e.target.dataset?.a === 'ad-sort') { S.adSort = e.target.value; render(); return; }
  if (e.target.dataset?.a === 'ad-q') { S.aQ = e.target.value; clearTimeout(S.aqT); S.aqT = setTimeout(loadAgents, 300); return; }
  if (e.target.dataset?.a === 'pl-site') { (S.pl ||= { k: 'web' }).site = e.target.value; e.target.classList.remove('bad'); return; }
  if (e.target.id === 'lic' && S.licNF) { S.licNF = null; e.target.classList.remove('bad'); }
  if (e.target.dataset?.a === 'vf-title' && S.vf) { S.vf.title = e.target.value; S.vf.auto = false; return; }
  if (e.target.dataset?.a === 'm-q') { S.filter.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(() => { const p = e.target.selectionStart; render(); const i = $('[data-a="m-q"]'); if (i) { i.focus(); i.setSelectionRange(p, p); } }, 250); return; }
  const el = e.target;
  if (el.id === 'slug') { (S.det ||= {}).slug = el.value; return checkSlug(); }
  if (el.type === 'checkbox' && el.name?.startsWith('lang_')) { const D = S.det ||= {}; const L = new Set(D.languages ?? S.me.languages ?? []); el.checked ? L.add(el.name.slice(5)) : L.delete(el.name.slice(5)); D.languages = [...L]; return; }
  if (el.closest('[data-form="details"]')) { (S.det ||= {})[el.name] = el.value; const p = $(`[data-p="${el.name}"]`); if (p) p.textContent = el.value || (el.name === 'name' ? t().name : ''); if (el.name === 'name' && (!S.me.slug || /^[0-9a-f]{8}$/.test(S.me.slug))) { const s = $('#slug'); if (s && S.det.slug == null) { s.value = suggestSlug({ name: el.value }); checkSlug(); } } return; }
  const k = el.dataset.f, F = S.form; if (!k || !F) return;
  if (k === 'price') { const raw = el.value.replace(/[^\d]/g, '').slice(0, 10); F.price = raw; const f = fmtNum(raw); if (el.value !== f) { el.value = f; el.setSelectionRange(f.length, f.length); } }
  else F[k] = el.value;
  if (k === 'headline') { const c = $('[data-hlcount]'); if (c) c.textContent = el.value.length + '/60'; }
  if (k === 'aiText') { if (F.aiMsg) F.aiMsg = ''; return; }
  if (F.missing) { el.classList.remove('bad'); el.closest('.pfx')?.classList.remove('bad'); }
  updPrev();
  F.is_draft ? scheduleSave() : (F.dirty = true);
});
document.addEventListener('change', async e => {
  { const el = e.target, a = el.dataset?.a;
    if (a === 'fv-file' && el.files[0]) { const f = el.files[0]; el.value = ''; S.vTarget = 'form'; return takeVideo(f, 0); }
    if (a === 'v-file' && el.files[0]) { const f = el.files[0]; el.value = ''; if (!R) S.vKind = el.dataset.intro ? 'about' : null; recClose(true); closeSheet(); return takeVideo(f, 0); }
    if (a === 'vf-chk' && S.vf) { S.vf[el.dataset.k] = el.checked; return; }
    if (a === 'vf-listing' && S.vf) { S.vf.listing_id = el.value; el.classList.remove('bad'); const x = S.listings.find(l => l.id === el.value); if (S.vf.auto && x) { S.vf.title = addrLine(x); render(); } return; }
    if (a === 'p-bg-custom') { S.post.P.bg = el.value; return render(); }
    if (a === 'p-tag-custom') { S.post.P.tag = el.value; return render(); }
    if (a === 'p-addlisting') { S.post.P.addToListing = el.checked; return; }
    if (a === 'p-upload' && el.files.length) { const f = [...el.files]; el.value = ''; return postUpload(f); } }
  const el = e.target, a = el.dataset.a, F = S.form;
  if (a === 'f-area') { S.filter.area = el.value; return render(); }
  if (a === 'f-sort') { S.filter.sort = el.value; return render(); }
  if (a === 'headshot' && el.files[0]) { const f = el.files[0]; el.value = ''; return cropSheet(f); }
  if (a === 'logo' && el.files[0]) { const f = el.files[0]; el.value = ''; return uploadLogo(f); }
  if (a === 'photos') return addPhotos(el.files);
  if (a === 'imp-file') return el.files[0] && importFile(el.files[0]);
  if (a === 'imp-on') { S.imp.items[+el.dataset.i].on = el.checked; return render(); }
  if (a === 'shot') { const imgs = []; for (const f of [...el.files].slice(0, 5)) imgs.push(await toDataUrl(await resize(f, 1400))); return fillAI({ images: imgs }); }
  if (a === 'price-hide' && F) { F.price_hidden = el.checked; render(); return F.is_draft ? scheduleSave() : (F.dirty = true); }
  const k = el.dataset.f; if (!k || !F) return;
  if (k === 'price') return;
  F[k] = el.value;
  if (k === 'property_type' || k === 'deal') render();
  if (k === 'city_id') { if (F.neighborhood_id && S.hoods.find(h => h.id == F.neighborhood_id)?.city_id != el.value) F.neighborhood_id = ''; render(); }
  if (k === 'neighborhood_id' && el.value) { F.city_id = S.hoods.find(h => h.id == el.value)?.city_id || F.city_id; render(); }
  if (k === 'street' || k === 'price' || k === 'rooms') { const d = findDup(F); if (d && !F.dupOk && d !== F.dup) { F.dup = d; render(); } }
  updPrev();
  F.is_draft ? scheduleSave() : (F.dirty = true);
});
window.addEventListener('beforeunload', e => { if (S.form && !S.form.is_draft && S.form.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- start ---------- */
setLang(S.lang);
db.onAuth(s => onSession(s));
db.session().then(s => onSession(s)).catch(() => onSession(null));
window.__studio = { S, db, render }; // for tests
// Remember whether the page strength card is open, so saving a sheet doesn't fold it again.
document.addEventListener('toggle', e => { if (e.target?.matches?.('[data-ps]')) S.psOpen = e.target.open; if (e.target?.matches?.('details.esec')) { const id = e.target.dataset.sec; if (e.target.open) S.edOpen = id; else if (S.edOpen === id) S.edOpen = null; } }, true);

// Logo switcher: Dira Studio <-> Dira Deals (31 Dec).
document.addEventListener('click', e => { const b = e.target.closest('[data-sw]'); if (!b) return; e.preventDefault(); ddSwitch(b, 'studio', '#/listings', `${CFG.site}/${S.lang}/`, S.lang === 'he'); });
