import { useState, useEffect, useRef, useCallback } from "react";

// ─── GOOGLE FONT INJECTION ───────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,600,700,800,900&f[]=satoshi@300,400,500,600,700,800&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --navy: #0A1628; --navy-mid: #122040; --blue: #1A56DB; --blue-light: #2563EB;
    --blue-pale: #EFF6FF; --sky: #38BDF8; --teal: #0EA5E9;
    --gray-50: #F8FAFC; --gray-100: #F1F5F9; --gray-200: #E2E8F0;
    --gray-300: #CBD5E1; --gray-400: #94A3B8; --gray-500: #64748B;
    --gray-600: #475569; --gray-700: #334155; --gray-800: #1E293B;
    --green: #10B981; --green-light: #ECFDF5;
    --yellow: #F59E0B; --yellow-light: #FFFBEB;
    --red: #EF4444; --red-light: #FEF2F2;
    --orange: #F97316; --purple: #8B5CF6;
    --radius: 12px; --radius-lg: 18px;
    --shadow-sm: 0 1px 3px rgba(0,0,0,.08);
    --shadow: 0 4px 16px rgba(10,22,40,.1);
    --shadow-lg: 0 12px 40px rgba(10,22,40,.15);
    --shadow-xl: 0 24px 64px rgba(10,22,40,.18);
    font-family: 'Satoshi', sans-serif;
  }
  body { background: var(--gray-50); color: var(--gray-800); overflow-x: hidden; }
  button { font-family: inherit; cursor: pointer; }
  input, select, textarea { font-family: inherit; }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--gray-300); border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes scaleIn { from { opacity:0; transform:scale(.96); } to { opacity:1; transform:scale(1); } }
  @keyframes slideRight { from { opacity:0; transform:translateX(24px); } to { opacity:1; transform:translateX(0); } }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
  .fade-up  { animation: fadeUp  .45s cubic-bezier(.16,1,.3,1) both; }
  .fade-in  { animation: fadeIn  .3s ease both; }
  .scale-in { animation: scaleIn .3s cubic-bezier(.16,1,.3,1) both; }
  .slide-right { animation: slideRight .35s cubic-bezier(.16,1,.3,1) both; }
`;
const styleEl = document.createElement("style");
styleEl.textContent = GLOBAL_CSS;
document.head.appendChild(styleEl);

// ─── DATA ────────────────────────────────────────────────────────────────────
// Helper to auto-assign colors and emojis by type
const _c=(i)=>["#1D4ED8","#7C3AED","#059669","#DC2626","#0891B2","#D97706","#4F46E5","#0F766E","#B45309","#9333EA","#065F46","#881337","#1E40AF","#92400E","#0369A1","#15803D","#6D28D9","#0C4A6E","#B91C1C","#4338CA","#7C2D12","#9D174D","#1E3A5F","#C2410C","#166534","#1e293b","#86198F","#0F4C75","#78350F","#064E3B"][i%30];
const _e=(type)=>type==="IIT"?"🏆":type==="NIT"?"🎓":type==="BITS"?"⭐":type==="Central"?"🏛️":"🔬";
let _id=0; const col=(name,location,state,students,type="Private")=>({id:++_id,name,location,state,students,color:_c(_id),emoji:_e(type),type});

const COLLEGES = [
  // ══ IITs ══════════════════════════════════════════════════════════════════
  col("IIT Bombay","Mumbai, Maharashtra","Maharashtra",11500,"IIT"),
  col("IIT Delhi","New Delhi, Delhi","Delhi",10800,"IIT"),
  col("IIT Madras","Chennai, Tamil Nadu","Tamil Nadu",10200,"IIT"),
  col("IIT Kanpur","Kanpur, Uttar Pradesh","Uttar Pradesh",9800,"IIT"),
  col("IIT Kharagpur","Kharagpur, West Bengal","West Bengal",12000,"IIT"),
  col("IIT Roorkee","Roorkee, Uttarakhand","Uttarakhand",9200,"IIT"),
  col("IIT Hyderabad","Hyderabad, Telangana","Telangana",5800,"IIT"),
  col("IIT Gandhinagar","Gandhinagar, Gujarat","Gujarat",4200,"IIT"),
  col("IIT Bhubaneswar","Bhubaneswar, Odisha","Odisha",3800,"IIT"),
  col("IIT Patna","Patna, Bihar","Bihar",3600,"IIT"),
  col("IIT Jodhpur","Jodhpur, Rajasthan","Rajasthan",4000,"IIT"),
  col("IIT Indore","Indore, Madhya Pradesh","Madhya Pradesh",4400,"IIT"),
  col("IIT Mandi","Mandi, Himachal Pradesh","Himachal Pradesh",2800,"IIT"),
  col("IIT Varanasi (BHU)","Varanasi, Uttar Pradesh","Uttar Pradesh",6500,"IIT"),
  col("IIT Ropar","Ropar, Punjab","Punjab",2600,"IIT"),
  col("IIT Guwahati","Guwahati, Assam","Assam",5200,"IIT"),
  col("IIT Palakkad","Palakkad, Kerala","Kerala",2400,"IIT"),
  col("IIT Tirupati","Tirupati, Andhra Pradesh","Andhra Pradesh",2200,"IIT"),
  col("IIT Jammu","Jammu, J&K","Jammu & Kashmir",2000,"IIT"),
  col("IIT Dharwad","Dharwad, Karnataka","Karnataka",2000,"IIT"),
  col("IIT Bhilai","Bhilai, Chhattisgarh","Chhattisgarh",1800,"IIT"),
  col("IIT Goa","Goa, Goa","Goa",1600,"IIT"),
  col("IIT Chhattisgarh (IIT Raipur)","Raipur, Chhattisgarh","Chhattisgarh",1800,"IIT"),
  col("IIT Sikkim","Ravangla, Sikkim","Sikkim",1200,"IIT"),

  // ══ NITs ══════════════════════════════════════════════════════════════════
  col("NIT Warangal","Warangal, Telangana","Telangana",5200,"NIT"),
  col("NIT Trichy","Tiruchirappalli, Tamil Nadu","Tamil Nadu",6800,"NIT"),
  col("NIT Calicut","Kozhikode, Kerala","Kerala",5600,"NIT"),
  col("NIT Rourkela","Rourkela, Odisha","Odisha",6200,"NIT"),
  col("NIT Surathkal","Mangaluru, Karnataka","Karnataka",5800,"NIT"),
  col("NIT Allahabad (MNNIT)","Allahabad, Uttar Pradesh","Uttar Pradesh",5400,"NIT"),
  col("NIT Bhopal (MANIT)","Bhopal, Madhya Pradesh","Madhya Pradesh",5100,"NIT"),
  col("NIT Jamshedpur","Jamshedpur, Jharkhand","Jharkhand",4600,"NIT"),
  col("NIT Srinagar","Srinagar, J&K","Jammu & Kashmir",4200,"NIT"),
  col("NIT Silchar","Silchar, Assam","Assam",4000,"NIT"),
  col("NIT Durgapur","Durgapur, West Bengal","West Bengal",5000,"NIT"),
  col("NIT Hamirpur","Hamirpur, Himachal Pradesh","Himachal Pradesh",3800,"NIT"),
  col("NIT Patna","Patna, Bihar","Bihar",3600,"NIT"),
  col("NIT Jalandhar","Jalandhar, Punjab","Punjab",5400,"NIT"),
  col("NIT Jaipur (MNIT)","Jaipur, Rajasthan","Rajasthan",5200,"NIT"),
  col("NIT Agartala","Agartala, Tripura","Tripura",3200,"NIT"),
  col("NIT Raipur","Raipur, Chhattisgarh","Chhattisgarh",4600,"NIT"),
  col("NIT Meghalaya","Shillong, Meghalaya","Meghalaya",2400,"NIT"),
  col("NIT Manipur","Imphal, Manipur","Manipur",2200,"NIT"),
  col("NIT Mizoram","Aizawl, Mizoram","Mizoram",2000,"NIT"),
  col("NIT Nagaland","Dimapur, Nagaland","Nagaland",1800,"NIT"),
  col("NIT Arunachal Pradesh","Yupia, Arunachal Pradesh","Arunachal Pradesh",1600,"NIT"),
  col("NIT Goa","Farmagudi, Goa","Goa",2800,"NIT"),
  col("NIT Surat (SVNIT)","Surat, Gujarat","Gujarat",5000,"NIT"),
  col("NIT Uttarakhand","Srinagar, Uttarakhand","Uttarakhand",3000,"NIT"),
  col("NIT Kurukshetra","Kurukshetra, Haryana","Haryana",5600,"NIT"),
  col("NIT Delhi","Delhi, Delhi","Delhi",3200,"NIT"),
  col("NIT Puducherry","Karaikal, Puducherry","Puducherry",2400,"NIT"),
  col("NIT Andhra Pradesh","Tadepalligudem, Andhra Pradesh","Andhra Pradesh",2800,"NIT"),
  col("NIT Sikkim","Ravangla, Sikkim","Sikkim",1400,"NIT"),
  col("NIT Karnataka (Surathkal)","Surathkal, Karnataka","Karnataka",5800,"NIT"),
  col("VNIT Nagpur","Nagpur, Maharashtra","Maharashtra",5200,"NIT"),

  // ══ BITS ══════════════════════════════════════════════════════════════════
  col("BITS Pilani – Pilani Campus","Pilani, Rajasthan","Rajasthan",5800,"BITS"),
  col("BITS Pilani – Goa Campus","Goa, Goa","Goa",3200,"BITS"),
  col("BITS Pilani – Hyderabad Campus","Hyderabad, Telangana","Telangana",4600,"BITS"),
  col("BITS Pilani – Mumbai Campus","Mumbai, Maharashtra","Maharashtra",4000,"BITS"),

  // ══ CENTRAL UNIVERSITIES / DEEMED ═════════════════════════════════════════
  col("Delhi Technological University","Delhi, Delhi","Delhi",8500,"Central"),
  col("NSUT New Delhi","New Delhi, Delhi","Delhi",6200,"Central"),
  col("IGDTUW Delhi","Delhi, Delhi","Delhi",4800,"Central"),
  col("ICT Mumbai","Mumbai, Maharashtra","Maharashtra",3600,"Central"),
  col("Jadavpur University","Kolkata, West Bengal","West Bengal",8000,"Central"),
  col("Bengal Engineering & Science University","Howrah, West Bengal","West Bengal",5400,"Central"),
  col("Thapar Institute of Engineering & Technology","Patiala, Punjab","Punjab",11000,"Central"),
  col("VIT Vellore","Vellore, Tamil Nadu","Tamil Nadu",25000,"Central"),
  col("VIT Chennai","Chennai, Tamil Nadu","Tamil Nadu",18000,"Central"),
  col("SRM Institute of Science & Technology","Kattankulathur, Tamil Nadu","Tamil Nadu",20000,"Central"),
  col("Amrita Vishwa Vidyapeetham","Coimbatore, Tamil Nadu","Tamil Nadu",15000,"Central"),
  col("Manipal Institute of Technology","Manipal, Karnataka","Karnataka",12000,"Central"),
  col("PES University","Bengaluru, Karnataka","Karnataka",8500,"Central"),
  col("RV College of Engineering","Bengaluru, Karnataka","Karnataka",7200,"Central"),
  col("BMS College of Engineering","Bengaluru, Karnataka","Karnataka",6800,"Central"),
  col("MS Ramaiah Institute of Technology","Bengaluru, Karnataka","Karnataka",7500,"Central"),
  col("NIE Mysuru","Mysuru, Karnataka","Karnataka",4200,"Central"),
  col("Dayananda Sagar College of Engineering","Bengaluru, Karnataka","Karnataka",5800,"Central"),

  // ══ TELANGANA ═════════════════════════════════════════════════════════════
  col("Osmania University College of Engineering","Hyderabad, Telangana","Telangana",4200),
  col("JNTU Hyderabad","Hyderabad, Telangana","Telangana",6800),
  col("Chaitanya Bharathi Institute of Technology","Hyderabad, Telangana","Telangana",5100),
  col("Vasavi College of Engineering","Hyderabad, Telangana","Telangana",3900),
  col("CVR College of Engineering","Hyderabad, Telangana","Telangana",3400),
  col("Vardhaman College of Engineering","Hyderabad, Telangana","Telangana",4700),
  col("Gokaraju Rangaraju Institute of Engineering","Hyderabad, Telangana","Telangana",4100),
  col("MLR Institute of Technology","Hyderabad, Telangana","Telangana",3600),
  col("Malla Reddy Engineering College","Secunderabad, Telangana","Telangana",5300),
  col("Sreenidhi Institute of Science & Technology","Hyderabad, Telangana","Telangana",3800),
  col("Anurag University","Hyderabad, Telangana","Telangana",4500),
  col("Guru Nanak Institutions Technical Campus","Hyderabad, Telangana","Telangana",3200),
  col("CMR College of Engineering & Technology","Hyderabad, Telangana","Telangana",2900),
  col("Institute of Aeronautical Engineering","Hyderabad, Telangana","Telangana",4000),
  col("Mahatma Gandhi Institute of Technology","Hyderabad, Telangana","Telangana",3700),
  col("VNR Vignana Jyothi Institute of Engineering","Hyderabad, Telangana","Telangana",4300),
  col("TKR College of Engineering & Technology","Hyderabad, Telangana","Telangana",2800),
  col("Vidya Jyothi Institute of Technology","Hyderabad, Telangana","Telangana",2600),
  col("Stanley College of Engineering & Technology","Hyderabad, Telangana","Telangana",2400),
  col("Warangal Institute of Technology & Science","Warangal, Telangana","Telangana",2200),
  col("Kakatiya Institute of Technology & Science","Warangal, Telangana","Telangana",2700),
  col("SR Engineering College","Warangal, Telangana","Telangana",3300),
  col("Bharat Institute of Engineering & Technology","Hyderabad, Telangana","Telangana",3000),
  col("Lords Institute of Engineering & Technology","Hyderabad, Telangana","Telangana",2300),
  col("Geethanjali College of Engineering & Technology","Hyderabad, Telangana","Telangana",3600),
  col("Ace Engineering College","Hyderabad, Telangana","Telangana",2800),
  col("Mahindra University","Hyderabad, Telangana","Telangana",1800),
  col("Hyderabad Institute of Technology & Management","Hyderabad, Telangana","Telangana",2500),
  col("Muffakham Jah College of Engineering","Hyderabad, Telangana","Telangana",3100),
  col("Deccan College of Engineering & Technology","Hyderabad, Telangana","Telangana",2600),
  col("Nawab Shah Alam Khan College of Engineering","Hyderabad, Telangana","Telangana",2400),
  col("Jyothishmathi Institute of Technology","Karimnagar, Telangana","Telangana",2200),
  col("Guru Raghavendra Institute of Technology","Hyderabad, Telangana","Telangana",2000),

  // ══ ANDHRA PRADESH ════════════════════════════════════════════════════════
  col("Andhra University College of Engineering","Visakhapatnam, Andhra Pradesh","Andhra Pradesh",5800),
  col("JNTU Anantapur","Anantapur, Andhra Pradesh","Andhra Pradesh",4200),
  col("JNTU Kakinada","Kakinada, Andhra Pradesh","Andhra Pradesh",5000),
  col("Koneru Lakshmaiah Education Foundation (KL University)","Guntur, Andhra Pradesh","Andhra Pradesh",14000),
  col("Vignan's Foundation for Science Technology & Research","Guntur, Andhra Pradesh","Andhra Pradesh",8500),
  col("VR Siddhartha Engineering College","Vijayawada, Andhra Pradesh","Andhra Pradesh",4600),
  col("Sri Venkateswara University College of Engineering","Tirupati, Andhra Pradesh","Andhra Pradesh",3800),
  col("RVR & JC College of Engineering","Guntur, Andhra Pradesh","Andhra Pradesh",4000),
  col("Godavari Institute of Engineering & Technology","Rajahmundry, Andhra Pradesh","Andhra Pradesh",3200),
  col("Sasi Institute of Technology & Engineering","Tadepalligudem, Andhra Pradesh","Andhra Pradesh",2800),
  col("Lendi Institute of Engineering & Technology","Vizianagaram, Andhra Pradesh","Andhra Pradesh",2400),
  col("Aditya Engineering College","Surampalem, Andhra Pradesh","Andhra Pradesh",3400),
  col("Seshadri Rao Gudlavalleru Engineering College","Gudlavalleru, Andhra Pradesh","Andhra Pradesh",2600),
  col("Vasireddy Venkatadri Institute of Technology","Guntur, Andhra Pradesh","Andhra Pradesh",3000),
  col("PBR Visvodaya Institute of Technology","Kavali, Andhra Pradesh","Andhra Pradesh",2200),

  // ══ KARNATAKA ═════════════════════════════════════════════════════════════
  col("Basaveshwar Engineering College","Bagalkot, Karnataka","Karnataka",3500),
  col("BVB College of Engineering & Technology","Hubballi, Karnataka","Karnataka",4200),
  col("KLS Gogte Institute of Technology","Belagavi, Karnataka","Karnataka",3800),
  col("SDM College of Engineering & Technology","Dharwad, Karnataka","Karnataka",3200),
  col("Siddaganga Institute of Technology","Tumakuru, Karnataka","Karnataka",5600),
  col("KLE Institute of Technology","Hubballi, Karnataka","Karnataka",3600),
  col("BMS Institute of Technology & Management","Bengaluru, Karnataka","Karnataka",4800),
  col("Dr. Ambedkar Institute of Technology","Bengaluru, Karnataka","Karnataka",3400),
  col("Global Academy of Technology","Bengaluru, Karnataka","Karnataka",3000),
  col("East West Institute of Technology","Bengaluru, Karnataka","Karnataka",2800),
  col("CMRIT Bengaluru","Bengaluru, Karnataka","Karnataka",4200),
  col("New Horizon College of Engineering","Bengaluru, Karnataka","Karnataka",3800),
  col("RNSIT Bengaluru","Bengaluru, Karnataka","Karnataka",4000),
  col("Acharya Institute of Technology","Bengaluru, Karnataka","Karnataka",3600),
  col("Sir M. Visvesvaraya Institute of Technology","Bengaluru, Karnataka","Karnataka",4400),
  col("JSS Science & Technology University","Mysuru, Karnataka","Karnataka",5000),
  col("University Visvesvaraya College of Engineering","Bengaluru, Karnataka","Karnataka",3200),
  col("Malnad College of Engineering","Hassan, Karnataka","Karnataka",2800),
  col("VVCE Mysuru","Mysuru, Karnataka","Karnataka",2600),
  col("Vidyavardhaka College of Engineering","Mysuru, Karnataka","Karnataka",2400),
  col("Alva's Institute of Engineering & Technology","Mangaluru, Karnataka","Karnataka",3000),
  col("Sahyadri College of Engineering & Management","Mangaluru, Karnataka","Karnataka",3200),
  col("St. Joseph Engineering College","Mangaluru, Karnataka","Karnataka",2800),
  col("NMAM Institute of Technology","Nitte, Karnataka","Karnataka",3400),

  // ══ TAMIL NADU ════════════════════════════════════════════════════════════
  col("Anna University","Chennai, Tamil Nadu","Tamil Nadu",7200),
  col("MIT Chennai","Chennai, Tamil Nadu","Tamil Nadu",3200),
  col("College of Engineering Guindy (CEG)","Chennai, Tamil Nadu","Tamil Nadu",4800),
  col("PSG College of Technology","Coimbatore, Tamil Nadu","Tamil Nadu",6500),
  col("Coimbatore Institute of Technology","Coimbatore, Tamil Nadu","Tamil Nadu",4200),
  col("Sri Krishna College of Engineering","Coimbatore, Tamil Nadu","Tamil Nadu",3800),
  col("KPR Institute of Engineering & Technology","Coimbatore, Tamil Nadu","Tamil Nadu",3400),
  col("Kumaraguru College of Technology","Coimbatore, Tamil Nadu","Tamil Nadu",5000),
  col("Sri Ramakrishna Engineering College","Coimbatore, Tamil Nadu","Tamil Nadu",4000),
  col("Bannari Amman Institute of Technology","Erode, Tamil Nadu","Tamil Nadu",4400),
  col("Kongu Engineering College","Erode, Tamil Nadu","Tamil Nadu",4800),
  col("Thiagarajar College of Engineering","Madurai, Tamil Nadu","Tamil Nadu",4200),
  col("Mepco Schlenk Engineering College","Sivakasi, Tamil Nadu","Tamil Nadu",3600),
  col("Arulmigu Kalasalingam College of Engineering","Virudhunagar, Tamil Nadu","Tamil Nadu",3000),
  col("Government College of Engineering Tirunelveli","Tirunelveli, Tamil Nadu","Tamil Nadu",2800),
  col("Saranathan College of Engineering","Tiruchirappalli, Tamil Nadu","Tamil Nadu",2600),
  col("K.S.Rangasamy College of Technology","Namakkal, Tamil Nadu","Tamil Nadu",3200),
  col("SNS College of Technology","Coimbatore, Tamil Nadu","Tamil Nadu",3800),
  col("Sri Eshwar College of Engineering","Coimbatore, Tamil Nadu","Tamil Nadu",3000),
  col("Karpagam Academy of Higher Education","Coimbatore, Tamil Nadu","Tamil Nadu",4200),
  col("RMK Engineering College","Chennai, Tamil Nadu","Tamil Nadu",3400),
  col("Vel Tech Rangarajan Dr. Sagunthala R&D Institute","Chennai, Tamil Nadu","Tamil Nadu",5200),
  col("B.S. Abdur Rahman Crescent Institute","Chennai, Tamil Nadu","Tamil Nadu",4600),
  col("Sathyabama Institute of Science & Technology","Chennai, Tamil Nadu","Tamil Nadu",8500),
  col("Saveetha Engineering College","Chennai, Tamil Nadu","Tamil Nadu",4200),

  // ══ MAHARASHTRA ═══════════════════════════════════════════════════════════
  col("COEP Technological University","Pune, Maharashtra","Maharashtra",5200),
  col("VJTI Mumbai","Mumbai, Maharashtra","Maharashtra",4800),
  col("Pune Institute of Computer Technology","Pune, Maharashtra","Maharashtra",3600),
  col("MIT College of Engineering Pune","Pune, Maharashtra","Maharashtra",4400),
  col("VIT Pune","Pune, Maharashtra","Maharashtra",4000),
  col("Cummins College of Engineering","Pune, Maharashtra","Maharashtra",2800),
  col("PICT Pune","Pune, Maharashtra","Maharashtra",3200),
  col("Symbiosis Institute of Technology","Pune, Maharashtra","Maharashtra",4600),
  col("Sandip Institute of Technology","Nashik, Maharashtra","Maharashtra",3000),
  col("SPIT Mumbai","Mumbai, Maharashtra","Maharashtra",2600),
  col("K.J. Somaiya College of Engineering","Mumbai, Maharashtra","Maharashtra",3400),
  col("Dwarkadas J. Sanghvi College of Engineering","Mumbai, Maharashtra","Maharashtra",2800),
  col("Thadomal Shahani Engineering College","Mumbai, Maharashtra","Maharashtra",3000),
  col("Fr. C. Rodrigues Institute of Technology","Navi Mumbai, Maharashtra","Maharashtra",2600),
  col("Pillai College of Engineering","Navi Mumbai, Maharashtra","Maharashtra",2800),
  col("Lokmanya Tilak College of Engineering","Navi Mumbai, Maharashtra","Maharashtra",2400),
  col("Army Institute of Technology","Pune, Maharashtra","Maharashtra",2000),
  col("Government College of Engineering Nagpur","Nagpur, Maharashtra","Maharashtra",3200),
  col("YCCE Nagpur","Nagpur, Maharashtra","Maharashtra",3400),
  col("Shri Ramdeobaba College of Engineering & Management","Nagpur, Maharashtra","Maharashtra",4200),
  col("Government Engineering College Aurangabad","Aurangabad, Maharashtra","Maharashtra",2600),
  col("Marathwada Institute of Technology","Aurangabad, Maharashtra","Maharashtra",3000),

  // ══ UTTAR PRADESH ═════════════════════════════════════════════════════════
  col("HBTU Kanpur","Kanpur, Uttar Pradesh","Uttar Pradesh",4200),
  col("GB Pant Government Engineering College","New Delhi/UP, Uttar Pradesh","Uttar Pradesh",3800),
  col("Amity University Noida","Noida, Uttar Pradesh","Uttar Pradesh",18000),
  col("Galgotias University","Greater Noida, Uttar Pradesh","Uttar Pradesh",12000),
  col("Sharda University","Greater Noida, Uttar Pradesh","Uttar Pradesh",10000),
  col("GL Bajaj Institute of Technology","Greater Noida, Uttar Pradesh","Uttar Pradesh",4200),
  col("JSS Academy of Technical Education Noida","Noida, Uttar Pradesh","Uttar Pradesh",3600),
  col("Ajay Kumar Garg Engineering College","Ghaziabad, Uttar Pradesh","Uttar Pradesh",3400),
  col("Kiet Group of Institutions","Ghaziabad, Uttar Pradesh","Uttar Pradesh",5800),
  col("Dr. APJ Abdul Kalam Technical University","Lucknow, Uttar Pradesh","Uttar Pradesh",8000),
  col("Institute of Engineering & Technology Lucknow","Lucknow, Uttar Pradesh","Uttar Pradesh",3200),
  col("Bundelkhand Institute of Engineering & Technology","Jhansi, Uttar Pradesh","Uttar Pradesh",2800),
  col("Meerut Institute of Engineering & Technology","Meerut, Uttar Pradesh","Uttar Pradesh",3800),
  col("BIET Jhansi","Jhansi, Uttar Pradesh","Uttar Pradesh",2400),

  // ══ RAJASTHAN ═════════════════════════════════════════════════════════════
  col("Government Engineering College Ajmer","Ajmer, Rajasthan","Rajasthan",2800),
  col("Poornima Group of Institutions","Jaipur, Rajasthan","Rajasthan",5200),
  col("Arya College of Engineering","Jaipur, Rajasthan","Rajasthan",4000),
  col("Swami Keshvanand Institute of Technology","Jaipur, Rajasthan","Rajasthan",4400),
  col("Vivekananda Global University","Jaipur, Rajasthan","Rajasthan",3600),
  col("LNM Institute of Information Technology","Jaipur, Rajasthan","Rajasthan",2200),
  col("Global Institute of Technology","Jaipur, Rajasthan","Rajasthan",2800),
  col("Manipal University Jaipur","Jaipur, Rajasthan","Rajasthan",8000),
  col("Amity University Jaipur","Jaipur, Rajasthan","Rajasthan",5000),
  col("RTU Kota","Kota, Rajasthan","Rajasthan",3000),
  col("Engineering College Bikaner","Bikaner, Rajasthan","Rajasthan",2200),

  // ══ GUJARAT ═══════════════════════════════════════════════════════════════
  col("LD College of Engineering","Ahmedabad, Gujarat","Gujarat",4800),
  col("BVM Engineering College","Anand, Gujarat","Gujarat",3600),
  col("Sardar Vallabhbhai Patel Institute of Technology","Anand, Gujarat","Gujarat",2800),
  col("GEC Surat","Surat, Gujarat","Gujarat",3200),
  col("Dhirubhai Ambani Institute of ICT","Gandhinagar, Gujarat","Gujarat",3000),
  col("Nirma University","Ahmedabad, Gujarat","Gujarat",8500),
  col("PDEU (PDPU)","Gandhinagar, Gujarat","Gujarat",4200),
  col("Charotar University of Science & Technology","Anand, Gujarat","Gujarat",5000),
  col("Ahmedabad University","Ahmedabad, Gujarat","Gujarat",3600),
  col("Marwadi University","Rajkot, Gujarat","Gujarat",6000),
  col("Vishwakarma Government Engineering College","Ahmedabad, Gujarat","Gujarat",2600),
  col("Government Engineering College Bharuch","Bharuch, Gujarat","Gujarat",2400),
  col("Silver Oak University","Ahmedabad, Gujarat","Gujarat",4000),

  // ══ MADHYA PRADESH ════════════════════════════════════════════════════════
  col("SGSITS Indore","Indore, Madhya Pradesh","Madhya Pradesh",3800),
  col("IET DAVV Indore","Indore, Madhya Pradesh","Madhya Pradesh",3200),
  col("Shri Govindram Seksaria Institute of Technology","Indore, Madhya Pradesh","Madhya Pradesh",3000),
  col("Sage University","Indore, Madhya Pradesh","Madhya Pradesh",4200),
  col("Oriental Institute of Science & Technology","Bhopal, Madhya Pradesh","Madhya Pradesh",3600),
  col("Lakshmi Narain College of Technology","Bhopal, Madhya Pradesh","Madhya Pradesh",2800),
  col("Rajeev Gandhi Proudyogiki Vishwavidyalaya","Bhopal, Madhya Pradesh","Madhya Pradesh",5000),
  col("TIT Bhopal","Bhopal, Madhya Pradesh","Madhya Pradesh",3400),
  col("Jabalpur Engineering College","Jabalpur, Madhya Pradesh","Madhya Pradesh",2600),
  col("Shri Ram Institute of Technology","Jabalpur, Madhya Pradesh","Madhya Pradesh",2200),

  // ══ WEST BENGAL ═══════════════════════════════════════════════════════════
  col("Heritage Institute of Technology","Kolkata, West Bengal","West Bengal",4200),
  col("Institute of Engineering & Management","Kolkata, West Bengal","West Bengal",3800),
  col("Sister Nivedita University","Kolkata, West Bengal","West Bengal",3200),
  col("Techno India University","Kolkata, West Bengal","West Bengal",5000),
  col("MAKAUT Kolkata","Kolkata, West Bengal","West Bengal",4600),
  col("Netaji Subhash Engineering College","Kolkata, West Bengal","West Bengal",3600),
  col("Birbhum Institute of Engineering & Technology","Birbhum, West Bengal","West Bengal",2400),
  col("Meghnad Saha Institute of Technology","Kolkata, West Bengal","West Bengal",3000),
  col("RCC Institute of Information Technology","Kolkata, West Bengal","West Bengal",2800),
  col("Academy of Technology","Hooghly, West Bengal","West Bengal",2600),
  col("Government College of Engineering Kalyani","Kalyani, West Bengal","West Bengal",2200),
  col("Haldia Institute of Technology","Haldia, West Bengal","West Bengal",3400),

  // ══ KERALA ════════════════════════════════════════════════════════════════
  col("College of Engineering Trivandrum","Thiruvananthapuram, Kerala","Kerala",3800),
  col("College of Engineering Pune Kochi (Government)","Ernakulam, Kerala","Kerala",3200),
  col("TKM College of Engineering","Kollam, Kerala","Kerala",3000),
  col("Mar Baselios College of Engineering","Ernakulam, Kerala","Kerala",2800),
  col("FISAT Angamaly","Ernakulam, Kerala","Kerala",2600),
  col("Rajagiri School of Engineering & Technology","Ernakulam, Kerala","Kerala",3200),
  col("Model Engineering College","Ernakulam, Kerala","Kerala",2400),
  col("NSS College of Engineering","Palakkad, Kerala","Kerala",2200),
  col("Govt. Engineering College Thrissur","Thrissur, Kerala","Kerala",2600),
  col("Marian Engineering College","Thiruvananthapuram, Kerala","Kerala",2800),
  col("LBS College of Engineering","Kasaragod, Kerala","Kerala",2000),
  col("Sree Chitra Thirunal College of Engineering","Thiruvananthapuram, Kerala","Kerala",2400),
  col("SCMS School of Engineering & Technology","Ernakulam, Kerala","Kerala",3000),

  // ══ PUNJAB & HARYANA ══════════════════════════════════════════════════════
  col("PEC University of Technology","Chandigarh, Punjab","Punjab",4200),
  col("Chandigarh University","Mohali, Punjab","Punjab",25000),
  col("Lovely Professional University","Phagwara, Punjab","Punjab",30000),
  col("Punjab Engineering College","Chandigarh, Punjab","Punjab",4000),
  col("Chitkara University","Rajpura, Punjab","Punjab",8000),
  col("CT Institute of Engineering","Jalandhar, Punjab","Punjab",3200),
  col("DAV University","Jalandhar, Punjab","Punjab",4600),
  col("Guru Nanak Dev Engineering College","Ludhiana, Punjab","Punjab",3800),
  col("NIT Kurukshetra","Kurukshetra, Haryana","Haryana",5600,"NIT"),
  col("DCR University of Science & Technology","Murthal, Haryana","Haryana",3200),
  col("YMCA University of Science & Technology","Faridabad, Haryana","Haryana",3000),
  col("J.C. Bose UST Faridabad","Faridabad, Haryana","Haryana",2800),
  col("Manav Rachna International Institute","Faridabad, Haryana","Haryana",6000),
  col("BML Munjal University","Gurugram, Haryana","Haryana",2600),

  // ══ DELHI & NCR ═══════════════════════════════════════════════════════════
  col("Netaji Subhas University of Technology","Delhi, Delhi","Delhi",5200),
  col("IP University Delhi","Delhi, Delhi","Delhi",12000),
  col("Indraprastha Institute of Information Technology","Delhi, Delhi","Delhi",2800),
  col("Jamia Millia Islamia Engineering","Delhi, Delhi","Delhi",3200),
  col("Maharaja Agrasen Institute of Technology","Delhi, Delhi","Delhi",2600),
  col("Bhagwan Parshuram Institute of Technology","Delhi, Delhi","Delhi",2000),
  col("Amity University Noida","Noida, Delhi NCR","Delhi",18000),
  col("Bennett University","Greater Noida, Delhi NCR","Delhi",4000),

  // ══ ASSAM & NORTHEAST ═════════════════════════════════════════════════════
  col("Jorhat Engineering College","Jorhat, Assam","Assam",2400),
  col("Bineswar Brahma Engineering College","Kokrajhar, Assam","Assam",1800),
  col("Central Institute of Technology Kokrajhar","Kokrajhar, Assam","Assam",2200),
  col("Assam Engineering College","Guwahati, Assam","Assam",3000),
  col("Royal Global University","Guwahati, Assam","Assam",3200),
  col("Dibrugarh University Institute of Engineering","Dibrugarh, Assam","Assam",2000),
  col("Girijananda Chowdhury University","Guwahati, Assam","Assam",2800),
  col("NERIST Arunachal Pradesh","Nirjuli, Arunachal Pradesh","Arunachal Pradesh",2000),
  col("SLIET Punjab","Longowal, Punjab","Punjab",2600),
  col("Mizoram University Department of Engineering","Aizawl, Mizoram","Mizoram",1600),
  col("Manipur Institute of Technology","Imphal, Manipur","Manipur",1800),
  col("Sikkim Manipal Institute of Technology","Majitar, Sikkim","Sikkim",2200),

  // ══ ODISHA ════════════════════════════════════════════════════════════════
  col("College of Engineering & Technology Bhubaneswar","Bhubaneswar, Odisha","Odisha",3200),
  col("ITER Bhubaneswar","Bhubaneswar, Odisha","Odisha",4200),
  col("Silicon Institute of Technology","Bhubaneswar, Odisha","Odisha",3800),
  col("Kalinga Institute of Industrial Technology (KIIT)","Bhubaneswar, Odisha","Odisha",20000),
  col("CV Raman Global University","Bhubaneswar, Odisha","Odisha",6000),
  col("SOA University (ITER)","Bhubaneswar, Odisha","Odisha",8000),
  col("Gandhi Institute for Technology","Bhubaneswar, Odisha","Odisha",3000),
  col("Trident Academy of Technology","Bhubaneswar, Odisha","Odisha",2800),
  col("Synergy Institute of Technology","Bhubaneswar, Odisha","Odisha",2400),
  col("Veer Surendra Sai University of Technology","Burla, Odisha","Odisha",4600),

  // ══ JHARKHAND & BIHAR ═════════════════════════════════════════════════════
  col("BIT Sindri","Dhanbad, Jharkhand","Jharkhand",3200),
  col("BIT Mesra","Ranchi, Jharkhand","Jharkhand",5000),
  col("XLRI / Xavier University","Jamshedpur, Jharkhand","Jharkhand",2200),
  col("Usha Martin University","Ranchi, Jharkhand","Jharkhand",2600),
  col("Jharkhand Rai University","Ranchi, Jharkhand","Jharkhand",2400),
  col("GIET University","Gunupur, Odisha","Odisha",2800),
  col("Bihar College of Engineering Patna","Patna, Bihar","Bihar",3000),
  col("Muzaffarpur Institute of Technology","Muzaffarpur, Bihar","Bihar",2400),
  col("Government Polytechnic Patna","Patna, Bihar","Bihar",2200),
  col("Maulana Azad National Institute of Technology Patna","Patna, Bihar","Bihar",3800),

  // ══ CHHATTISGARH ══════════════════════════════════════════════════════════
  col("GEC Raipur","Raipur, Chhattisgarh","Chhattisgarh",2800),
  col("Bhilai Institute of Technology","Durg, Chhattisgarh","Chhattisgarh",3000),
  col("Shri Shankaracharya Technical Campus","Bhilai, Chhattisgarh","Chhattisgarh",2600),
  col("Rungta College of Engineering","Bhilai, Chhattisgarh","Chhattisgarh",2400),
  col("Columbia Institute of Engineering & Technology","Raipur, Chhattisgarh","Chhattisgarh",2200),
  col("CSVTU Bhilai","Bhilai, Chhattisgarh","Chhattisgarh",2000),

  // ══ HIMACHAL PRADESH & UTTARAKHAND ════════════════════════════════════════
  col("JUIT Waknaghat","Solan, Himachal Pradesh","Himachal Pradesh",3200),
  col("Chitkara University Himachal","Baddi, Himachal Pradesh","Himachal Pradesh",4000),
  col("Bahra University","Solan, Himachal Pradesh","Himachal Pradesh",2600),
  col("APG Shimla University","Shimla, Himachal Pradesh","Himachal Pradesh",2200),
  col("Graphic Era University","Dehradun, Uttarakhand","Uttarakhand",8000),
  col("DIT University","Dehradun, Uttarakhand","Uttarakhand",4200),
  col("Uttaranchal University","Dehradun, Uttarakhand","Uttarakhand",3600),
  col("HNB Garhwal University","Srinagar, Uttarakhand","Uttarakhand",3000),
  col("Quantum University","Roorkee, Uttarakhand","Uttarakhand",3200),

  // ══ GOA ═══════════════════════════════════════════════════════════════════
  col("Goa College of Engineering","Farmagudi, Goa","Goa",2800),
  col("Don Bosco College of Engineering","Fatorda, Goa","Goa",2200),
  col("Padre Conceicao College of Engineering","Verna, Goa","Goa",2000),

  // ══ JAMMU & KASHMIR ═══════════════════════════════════════════════════════
  col("University of Jammu Engineering","Jammu, Jammu & Kashmir","Jammu & Kashmir",3000),
  col("SSM College of Engineering","Pattan, Jammu & Kashmir","Jammu & Kashmir",2200),
  col("Islamic University of Science & Technology","Awantipora, Jammu & Kashmir","Jammu & Kashmir",2800),
  col("GCET Jammu","Jammu, Jammu & Kashmir","Jammu & Kashmir",2400),
];


const INTERNSHIPS = [
  { id:1, company:"Google", logo:"🔵", role:"ML Engineer Intern", skills:["Python","TensorFlow","ML"], domain:"AI/ML", type:"Paid", mode:"Remote", duration:"3 months", stipend:"₹60,000/mo", openings:5, rating:4.9, color:"#4285F4" },
  { id:2, company:"Microsoft", logo:"🟦", role:"SDE Intern", skills:["C++","Algorithms","System Design"], domain:"Software Dev", type:"Paid", mode:"Hybrid", duration:"6 months", stipend:"₹55,000/mo", openings:8, rating:4.8, color:"#00A4EF" },
  { id:3, company:"Amazon", logo:"🟠", role:"Data Science Intern", skills:["Python","SQL","Statistics"], domain:"Data Science", type:"Paid", mode:"Onsite", duration:"4 months", stipend:"₹50,000/mo", openings:4, rating:4.7, color:"#FF9900" },
  { id:4, company:"Zepto", logo:"🟣", role:"Frontend Developer", skills:["React","TypeScript","CSS"], domain:"Web Dev", type:"Paid", mode:"Hybrid", duration:"3 months", stipend:"₹35,000/mo", openings:6, rating:4.5, color:"#7C3AED" },
  { id:5, company:"ISRO", logo:"🚀", role:"Research Intern", skills:["MATLAB","Signal Processing"], domain:"Research", type:"Unpaid", mode:"Onsite", duration:"2 months", stipend:"Certificate Only", openings:3, rating:4.9, color:"#1D4ED8" },
  { id:6, company:"PhonePe", logo:"💜", role:"Backend Engineer Intern", skills:["Java","Spring Boot","Redis"], domain:"Software Dev", type:"Performance", mode:"Remote", duration:"6 months", stipend:"Performance Based", openings:10, rating:4.6, color:"#6D28D9" },
  { id:7, company:"Swiggy", logo:"🟧", role:"Data Analyst Intern", skills:["SQL","Tableau","Excel"], domain:"Data Science", type:"Paid", mode:"Hybrid", duration:"3 months", stipend:"₹30,000/mo", openings:7, rating:4.4, color:"#EA580C" },
  { id:8, company:"Infosys", logo:"🔷", role:"Full Stack Intern", skills:["React","Node.js","MongoDB"], domain:"Web Dev", type:"Paid", mode:"Onsite", duration:"6 months", stipend:"₹20,000/mo", openings:20, rating:4.2, color:"#0EA5E9" },
];

const APPLICATIONS = [
  { id:1, company:"Google", role:"ML Engineer Intern", applied:"Jan 15", status:"shortlisted", domain:"AI/ML" },
  { id:2, company:"Microsoft", role:"SDE Intern", applied:"Jan 20", status:"review", domain:"Software Dev" },
  { id:3, company:"Zepto", role:"Frontend Developer", applied:"Feb 2", status:"applied", domain:"Web Dev" },
  { id:4, company:"Infosys", role:"Full Stack Intern", applied:"Dec 10", status:"selected", domain:"Web Dev" },
  { id:5, company:"ISRO", role:"Research Intern", applied:"Nov 5", status:"rejected", domain:"Research" },
];

const STUDENTS = [
  { id:"21CS001", name:"Arjun Sharma", dept:"CSE", skills:["Python","ML","React"], cgpa:8.9, internship:"Google – ML Intern", status:"Active", cert:3 },
  { id:"21CS002", name:"Priya Menon", dept:"CSE", skills:["Java","Spring Boot","SQL"], cgpa:9.1, internship:"Microsoft – SDE", status:"Active", cert:5 },
  { id:"21EC001", name:"Karthik Raj", dept:"ECE", skills:["MATLAB","Signal Processing"], cgpa:8.3, internship:"ISRO – Research", status:"Active", cert:2 },
  { id:"21ME001", name:"Divya Nair", dept:"MECH", skills:["AutoCAD","SolidWorks"], cgpa:7.8, internship:"None", status:"Seeking", cert:1 },
  { id:"21CS003", name:"Rohan Verma", dept:"CSE", skills:["React","Node.js","MongoDB"], cgpa:8.5, internship:"Swiggy – Data Analyst", status:"Active", cert:4 },
  { id:"21CS004", name:"Sneha Iyer", dept:"CSE", skills:["Python","Tableau","SQL"], cgpa:8.7, internship:"PhonePe – Backend", status:"Active", cert:3 },
];

const NOTIFICATIONS_DATA = [
  { id:1, icon:"📨", bg:"#EFF6FF", title:"Application Shortlisted!", msg:"Google shortlisted you for ML Engineer Intern.", time:"2 hours ago", unread:true },
  { id:2, icon:"⏰", bg:"#FFFBEB", title:"Deadline Tomorrow", msg:"Microsoft SDE Intern application closes Jan 31.", time:"5 hours ago", unread:true },
  { id:3, icon:"📅", bg:"#F5F3FF", title:"Interview Scheduled", msg:"Google interview: Feb 5, 2025 at 10:00 AM.", time:"1 day ago", unread:true },
  { id:4, icon:"✅", bg:"#ECFDF5", title:"Certificate Verified", msg:"AWS Cloud Practitioner certificate verified.", time:"2 days ago", unread:false },
  { id:5, icon:"🌟", bg:"#FEF2F2", title:"New Matching Internship", msg:"3 new internships match your Python & ML skills!", time:"3 days ago", unread:false },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const statusCfg = {
  applied:     { label:"Applied",      cls:"status-applied" },
  review:      { label:"Under Review", cls:"status-review" },
  shortlisted: { label:"Shortlisted",  cls:"status-short" },
  rejected:    { label:"Rejected",     cls:"status-reject" },
  selected:    { label:"Selected",     cls:"status-select" },
};

const tagColor = {
  blue:   { bg:"#EFF6FF", color:"#1D4ED8", border:"rgba(29,78,216,.2)" },
  green:  { bg:"#ECFDF5", color:"#059669", border:"rgba(5,150,105,.2)" },
  yellow: { bg:"#FFFBEB", color:"#92400E", border:"rgba(245,158,11,.2)" },
  red:    { bg:"#FEF2F2", color:"#DC2626", border:"rgba(220,38,38,.2)" },
  gray:   { bg:"#F1F5F9", color:"#475569", border:"#E2E8F0" },
  purple: { bg:"#F5F3FF", color:"#7C3AED", border:"rgba(124,58,237,.2)" },
};

// ─── TINY COMPONENTS ─────────────────────────────────────────────────────────
const Tag = ({ c="blue", children, style={} }) => (
  <span style={{ fontSize:11, fontWeight:700, padding:"3px 9px", borderRadius:6,
    background:tagColor[c].bg, color:tagColor[c].color,
    border:`1px solid ${tagColor[c].border}`, letterSpacing:.2, ...style }}>{children}</span>
);

const StatusBadge = ({ status }) => {
  const cfg = statusCfg[status] || { label:cap(status), cls:"status-applied" };
  const colors = {
    "status-applied":{ bg:"#EFF6FF", color:"#1D4ED8" },
    "status-review": { bg:"#FFFBEB", color:"#92400E" },
    "status-short":  { bg:"#F5F3FF", color:"#7C3AED" },
    "status-reject": { bg:"#FEF2F2", color:"#DC2626" },
    "status-select": { bg:"#ECFDF5", color:"#059669" },
  };
  const c = colors[cfg.cls] || colors["status-applied"];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4,
      padding:"4px 10px", borderRadius:20, fontSize:11, fontWeight:700,
      background:c.bg, color:c.color }}>{cfg.label}</span>
  );
};

const Btn = ({ onClick, children, style={}, variant="primary", small=false }) => {
  const base = { border:"none", borderRadius:small?8:10, cursor:"pointer",
    fontFamily:"inherit", fontWeight:700, transition:"all .15s",
    padding: small ? "7px 14px" : "11px 20px",
    fontSize: small ? 12 : 14 };
  const variants = {
    primary: { background:"linear-gradient(135deg,#1A56DB,#0EA5E9)", color:"#fff",
      boxShadow:"0 4px 14px rgba(26,86,219,.35)" },
    outline: { background:"#fff", color:"#475569", border:"1.5px solid #E2E8F0" },
    danger:  { background:"#FEF2F2", color:"#DC2626" },
    success: { background:"#ECFDF5", color:"#059669" },
    ghost:   { background:"transparent", color:"rgba(255,255,255,.5)", border:"1px solid rgba(255,255,255,.12)" },
  };
  return <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
};

const Card = ({ children, style={} }) => (
  <div style={{ background:"#fff", borderRadius:18, border:"1px solid #E2E8F0",
    boxShadow:"0 1px 3px rgba(0,0,0,.06)", overflow:"hidden", ...style }}>{children}</div>
);

const CardHeader = ({ title, action }) => (
  <div style={{ padding:"16px 20px", borderBottom:"1px solid #F1F5F9",
    display:"flex", alignItems:"center", justifyContent:"space-between" }}>
    <span style={{ fontSize:15, fontWeight:800, color:"#0A1628" }}>{title}</span>
    {action}
  </div>
);

const StatCard = ({ icon, label, value, change, up, bg }) => (
  <div style={{ background:"#fff", borderRadius:14, border:"1px solid #E2E8F0",
    padding:"18px 20px", display:"flex", alignItems:"flex-start", gap:14,
    boxShadow:"0 1px 3px rgba(0,0,0,.06)", transition:"all .2s",
    cursor:"default" }}
    onMouseEnter={e=>e.currentTarget.style.boxShadow="0 6px 20px rgba(10,22,40,.1)"}
    onMouseLeave={e=>e.currentTarget.style.boxShadow="0 1px 3px rgba(0,0,0,.06)"}>
    <div style={{ width:46, height:46, borderRadius:12, background:bg,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:22, flexShrink:0 }}>{icon}</div>
    <div>
      <div style={{ fontSize:26, fontWeight:800, color:"#0A1628", lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:12, color:"#64748B", marginTop:4, fontWeight:500 }}>{label}</div>
      {change && (
        <span style={{ fontSize:11, fontWeight:700, marginTop:6, display:"inline-flex",
          alignItems:"center", gap:3, padding:"2px 6px", borderRadius:6,
          background: up ? "#ECFDF5" : "#FEF2F2",
          color: up ? "#059669" : "#DC2626" }}>{up?"↑":"↓"} {change}</span>
      )}
    </div>
  </div>
);

const FormInput = ({ label, type="text", placeholder, value, onChange, onKeyDown, children, style={} }) => (
  <div style={{ marginBottom:16 }}>
    {label && <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#334155", marginBottom:6 }}>{label}</label>}
    {children || (
      <input type={type} placeholder={placeholder} value={value} onChange={onChange} onKeyDown={onKeyDown}
        style={{ width:"100%", padding:"11px 14px", borderRadius:10,
          border:"1.5px solid #E2E8F0", background:"#fff", fontSize:14,
          outline:"none", color:"#1E293B", transition:"border .2s", ...style }}
        onFocus={e=>e.target.style.borderColor="#1A56DB"}
        onBlur={e=>e.target.style.borderColor="#E2E8F0"} />
    )}
  </div>
);

const FormSelect = ({ label, options=[], value, onChange, style={} }) => (
  <div style={{ marginBottom:16 }}>
    {label && <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#334155", marginBottom:6 }}>{label}</label>}
    <select value={value} onChange={onChange}
      style={{ width:"100%", padding:"11px 14px", borderRadius:10,
        border:"1.5px solid #E2E8F0", background:"#fff", fontSize:14,
        outline:"none", color:"#1E293B", cursor:"pointer", ...style }}>
      {options.map(o => <option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
    </select>
  </div>
);

// ─── TOAST ───────────────────────────────────────────────────────────────────
const Toast = ({ toasts }) => (
  <div style={{ position:"fixed", bottom:24, right:24, zIndex:900, display:"flex", flexDirection:"column", gap:10 }}>
    {toasts.map(t => (
      <div key={t.id} className="slide-right" style={{ background: t.type==="success"?"#059669":t.type==="error"?"#DC2626":t.type==="warning"?"#F59E0B":"#0A1628",
        color: t.type==="warning"?"#0A1628":"#fff", padding:"11px 18px", borderRadius:10,
        fontSize:13, fontWeight:600, boxShadow:"0 8px 24px rgba(0,0,0,.2)",
        display:"flex", alignItems:"center", gap:10, minWidth:260 }}>
        <span>{t.type==="success"?"✅":t.type==="error"?"❌":t.type==="warning"?"⚠️":"ℹ️"}</span>
        {t.msg}
      </div>
    ))}
  </div>
);

// ─── NOTIFICATION PANEL ───────────────────────────────────────────────────────
const NotifPanel = ({ notifs, onMark, onClearAll, onClose }) => {
  const ref = useRef();
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div ref={ref} className="scale-in" style={{ position:"fixed", top:70, right:20, width:360,
      background:"#fff", borderRadius:18, boxShadow:"0 24px 64px rgba(10,22,40,.18)",
      border:"1px solid #E2E8F0", zIndex:500, overflow:"hidden" }}>
      <div style={{ padding:"14px 18px", borderBottom:"1px solid #F1F5F9",
        display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ fontWeight:800, fontSize:14, color:"#0A1628" }}>Notifications</span>
        <span onClick={onClearAll} style={{ fontSize:12, color:"#1A56DB", cursor:"pointer", fontWeight:600 }}>Mark all read</span>
      </div>
      <div style={{ maxHeight:380, overflowY:"auto" }}>
        {notifs.map(n => (
          <div key={n.id} onClick={() => onMark(n.id)} style={{
            padding:"13px 18px", display:"flex", gap:12, cursor:"pointer",
            background: n.unread ? "#EFF6FF" : "#fff",
            borderBottom:"1px solid #F8FAFC", transition:"background .1s" }}
            onMouseEnter={e=>e.currentTarget.style.background=n.unread?"#DBEAFE":"#F8FAFC"}
            onMouseLeave={e=>e.currentTarget.style.background=n.unread?"#EFF6FF":"#fff"}>
            <div style={{ width:36, height:36, borderRadius:10, background:n.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{n.icon}</div>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:"#1E293B" }}>{n.title}</div>
              <div style={{ fontSize:12, color:"#64748B", marginTop:2, lineHeight:1.4 }}>{n.msg}</div>
              <div style={{ fontSize:11, color:"#94A3B8", marginTop:4 }}>{n.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── INSTITUTION SELECT ───────────────────────────────────────────────────────
// Derive sorted unique states and type badges from COLLEGES data
const ALL_STATES = ["All States", ...Array.from(new Set(COLLEGES.map(c=>c.state))).sort()];
const ALL_TYPES  = ["All Types","IIT","NIT","BITS","Central","Private"];
const TYPE_COLOR = { IIT:"#F59E0B", NIT:"#10B981", BITS:"#8B5CF6", Central:"#0EA5E9", Private:"#64748B" };

const InstitutionScreen = ({ onContinue }) => {
  const [search, setSearch]       = useState("");
  const [stateFilter, setStateFil] = useState("");
  const [typeFilter, setTypeFil]  = useState("");
  const [selected, setSelected]   = useState(null);
  const selectedRef = useRef(null);
  const listRef     = useRef(null);

  const filtered = COLLEGES.filter(c => {
    const q = search.toLowerCase();
    return (
      (!q || c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || (c.type||"").toLowerCase().includes(q)) &&
      (!stateFilter || c.state === stateFilter) &&
      (!typeFilter  || c.type  === typeFilter)
    );
  });

  // Group by state, sorted alphabetically
  const grouped = {};
  filtered.forEach(c => { (grouped[c.state] = grouped[c.state]||[]).push(c); });
  const stateOrder = Object.keys(grouped).sort();

  useEffect(() => {
    if (selected && selectedRef.current && listRef.current) {
      const top = selectedRef.current.offsetTop - listRef.current.offsetTop;
      listRef.current.scrollTo({ top: top - 8, behavior:"smooth" });
    }
  }, [selected]);

  useEffect(() => {
    const handler = e => { if (e.key === "Enter" && selected) onContinue(selected); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [selected, onContinue]);

  const CollegeRow = ({ c }) => {
    const isSel = selected?.id === c.id;
    return (
      <div ref={isSel ? selectedRef : null} onClick={()=>setSelected(c)}
        style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 12px",
          borderRadius:9, cursor:"pointer", marginBottom:3, transition:"all .15s",
          background: isSel ? "rgba(26,86,219,.35)" : "transparent",
          border:`1px solid ${isSel ? "rgba(56,189,248,.5)" : "transparent"}` }}
        onMouseEnter={e=>{ if(!isSel) e.currentTarget.style.background="rgba(255,255,255,.07)"; }}
        onMouseLeave={e=>{ if(!isSel) e.currentTarget.style.background="transparent"; }}>
        <div style={{ width:36, height:36, borderRadius:8, background:`${c.color}22`,
          color:c.color, display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:16, flexShrink:0, border:`1px solid ${c.color}30` }}>{c.emoji}</div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:12.5, fontWeight:700,
            color: isSel ? "#fff" : "rgba(255,255,255,.88)",
            overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</div>
          <div style={{ fontSize:10.5, color:"rgba(255,255,255,.35)", marginTop:1 }}>
            📍 {c.location} · {(c.students||0).toLocaleString()} students
          </div>
        </div>
        {c.type && c.type !== "Private" && (
          <span style={{ fontSize:9, fontWeight:800, padding:"2px 7px", borderRadius:10, flexShrink:0,
            background:`${TYPE_COLOR[c.type]}22`, color:TYPE_COLOR[c.type],
            border:`1px solid ${TYPE_COLOR[c.type]}44` }}>{c.type}</span>
        )}
        {isSel
          ? <span style={{ fontSize:15, color:"#38BDF8", flexShrink:0 }}>✓</span>
          : <span style={{ fontSize:9, fontWeight:700, padding:"2px 7px", borderRadius:10, flexShrink:0,
              background:"rgba(16,185,129,.12)", color:"#6EE7B7", border:"1px solid rgba(16,185,129,.22)" }}>Active</span>
        }
      </div>
    );
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0A1628 0%,#122040 55%,#0D2D5E 100%)",
      display:"flex", alignItems:"center", justifyContent:"center", padding:"24px 16px",
      position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse 80% 60% at 50% 0%,rgba(26,86,219,.32) 0%,transparent 70%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:-200, right:-200, width:500, height:500, borderRadius:"50%",
        border:"2px solid rgba(56,189,248,.08)", pointerEvents:"none" }}/>

      <div className="fade-up" style={{ background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.1)",
        backdropFilter:"blur(20px)", borderRadius:22, padding:"32px 30px",
        width:"100%", maxWidth:620, position:"relative", zIndex:1,
        boxShadow:"0 24px 64px rgba(10,22,40,.4)",
        display:"flex", flexDirection:"column", height:"min(88vh, 780px)" }}>

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:11, marginBottom:22 }}>
          <div style={{ width:42, height:42, borderRadius:12, background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
            boxShadow:"0 4px 14px rgba(26,86,219,.5)" }}>🎓</div>
          <span style={{ fontSize:23, fontWeight:800, color:"#fff", letterSpacing:-.4 }}>
            Intern<span style={{ color:"#38BDF8" }}>Track</span>
          </span>
          <span style={{ marginLeft:"auto", fontSize:11, color:"rgba(255,255,255,.3)", fontWeight:600 }}>
            {COLLEGES.length} institutions
          </span>
        </div>

        <div style={{ fontFamily:"'Cabinet Grotesk', sans-serif", fontSize:30, color:"#fff", lineHeight:1.15, marginBottom:5, fontWeight:900, letterSpacing:-0.5 }}>
          Choose Your Institution
        </div>
        <p style={{ color:"rgba(255,255,255,.4)", fontSize:13, marginBottom:18 }}>
          Search across all IITs, NITs, BITS and BTech colleges in India
        </p>

        {/* Selected banner */}
        {selected && (
          <div className="fade-in" style={{ display:"flex", alignItems:"center", gap:11, padding:"11px 13px",
            borderRadius:11, background:"linear-gradient(135deg,rgba(26,86,219,.38),rgba(14,165,233,.28))",
            border:"1px solid rgba(56,189,248,.38)", marginBottom:11 }}>
            <div style={{ width:34, height:34, borderRadius:8, background:`${selected.color}28`,
              color:selected.color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{selected.emoji}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:10.5, color:"rgba(255,255,255,.4)", fontWeight:700, textTransform:"uppercase", letterSpacing:.5 }}>
                ✓ Selected · {selected.state}
              </div>
              <div style={{ fontSize:13, fontWeight:800, color:"#fff", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{selected.name}</div>
            </div>
            <button onClick={()=>setSelected(null)} style={{ background:"none", border:"none",
              color:"rgba(255,255,255,.35)", cursor:"pointer", fontSize:17, lineHeight:1, padding:4 }}>✕</button>
          </div>
        )}

        {/* Search */}
        <div style={{ position:"relative", marginBottom:8 }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,.28)", fontSize:15 }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            onKeyDown={e=>{ if(e.key==="Enter" && selected) onContinue(selected); }}
            placeholder="Search by college name, city, or type (IIT / NIT)…"
            style={{ width:"100%", padding:"11px 13px 11px 40px", borderRadius:10,
              border:"1px solid rgba(255,255,255,.12)", background:"rgba(255,255,255,.07)",
              color:"#fff", fontSize:13, outline:"none", fontFamily:"inherit" }}
            onFocus={e=>e.target.style.borderColor="#38BDF8"}
            onBlur={e=>e.target.style.borderColor="rgba(255,255,255,.12)"} />
        </div>

        {/* Filters row: State dropdown + Type pills */}
        <div style={{ display:"flex", gap:8, marginBottom:11, alignItems:"center", flexWrap:"wrap" }}>
          {/* State dropdown */}
          <select value={stateFilter} onChange={e=>setStateFil(e.target.value)}
            style={{ padding:"6px 10px", borderRadius:8, border:"1px solid rgba(255,255,255,.15)",
              background:"rgba(255,255,255,.08)", color: stateFilter ? "#38BDF8" : "rgba(255,255,255,.55)",
              fontSize:12, fontFamily:"inherit", cursor:"pointer", outline:"none",
              fontWeight:700, flex:"0 1 180px" }}>
            {ALL_STATES.map(s=>(
              <option key={s} value={s==="All States"?"":s}
                style={{ background:"#122040", color:"#fff" }}>{s}</option>
            ))}
          </select>

          {/* Type filter pills */}
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {ALL_TYPES.map(t => {
              const val = t==="All Types" ? "" : t;
              const active = typeFilter===val;
              const tc = TYPE_COLOR[t] || "#64748B";
              return (
                <button key={t} onClick={()=>setTypeFil(val)}
                  style={{ padding:"5px 10px", borderRadius:6, border:"1px solid", fontSize:10.5,
                    fontWeight:800, cursor:"pointer", fontFamily:"inherit", transition:"all .12s",
                    background: active ? `${tc}30` : "rgba(255,255,255,.04)",
                    borderColor: active ? `${tc}80` : "rgba(255,255,255,.1)",
                    color: active ? tc : "rgba(255,255,255,.42)" }}>
                  {t==="All Types" ? "All" : t}
                </button>
              );
            })}
          </div>

          <span style={{ marginLeft:"auto", fontSize:11, color:"rgba(255,255,255,.28)", fontWeight:700, whiteSpace:"nowrap" }}>
            {filtered.length} result{filtered.length!==1?"s":""}
          </span>
        </div>

        {/* Scrollable college list — flex-grows to fill available space */}
        <div ref={listRef} style={{ flex:1, overflowY:"auto", marginBottom:0, paddingRight:2, minHeight:120 }}>
          {stateOrder.length === 0 && (
            <div style={{ textAlign:"center", padding:"32px 0", color:"rgba(255,255,255,.25)", fontSize:13 }}>
              No colleges found — try a different search or filter
            </div>
          )}
          {stateOrder.map(st => (
            <div key={st}>
              <div style={{ fontSize:9, fontWeight:800, color:"rgba(255,255,255,.22)",
                textTransform:"uppercase", letterSpacing:"1.4px", padding:"8px 4px 4px", userSelect:"none",
                display:"flex", alignItems:"center", gap:8 }}>
                <span>📍 {st}</span>
                <span style={{ opacity:.5 }}>— {grouped[st].length}</span>
              </div>
              {grouped[st].map(c=><CollegeRow key={c.id} c={c} />)}
            </div>
          ))}
        </div>

        {/* Sticky footer — always pinned at bottom of card */}
        <div style={{ paddingTop:12, borderTop:"1px solid rgba(255,255,255,.08)", marginTop:12, flexShrink:0 }}>
          <button onClick={()=>selected && onContinue(selected)} disabled={!selected}
            style={{ width:"100%", padding:"13px 0", borderRadius:11,
              background: selected ? "linear-gradient(135deg,#1A56DB,#0EA5E9)" : "rgba(255,255,255,.07)",
              color: selected ? "#fff" : "rgba(255,255,255,.25)",
              fontSize:14, fontWeight:800, border:"none", cursor: selected?"pointer":"not-allowed",
              boxShadow: selected ? "0 4px 20px rgba(26,86,219,.45)" : "none",
              transition:"all .25s", fontFamily:"inherit" }}>
            {selected
              ? `Continue with ${selected.name.length>34 ? selected.name.slice(0,34)+"…" : selected.name} →`
              : "Select a college to continue"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const LoginScreen = ({ college, onLogin, onBack }) => {
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const roles = [
    { id:"student", icon:"🎒", label:"Student" },
    { id:"faculty", icon:"🏫", label:"Faculty" },
    { id:"company", icon:"🏢", label:"Company" },
    { id:"admin",   icon:"⚙️", label:"Admin" },
  ];

  return (
    <div style={{ minHeight:"100vh", display:"flex" }}>
      {/* Left */}
      <div style={{ flex:1, background:"linear-gradient(160deg,#0A1628 0%,#0D2D5E 100%)",
        display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 56px",
        position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-80, right:-80, width:360, height:360, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(26,86,219,.3) 0%,transparent 70%)", pointerEvents:"none" }} />

        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:56 }}>
          <div style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🎓</div>
          <span style={{ fontSize:24, fontWeight:800, color:"#fff" }}>Intern<span style={{ color:"#38BDF8" }}>Track</span></span>
        </div>

        <div className="fade-up" style={{ fontFamily:"'Cabinet Grotesk', sans-serif", fontSize:44, color:"#fff", lineHeight:1.1, marginBottom:16, fontWeight:900, letterSpacing:-1 }}>
          Connecting <em style={{ color:"#38BDF8", fontStyle:"italic" }}>Talent</em><br/>with Opportunity
        </div>
        <p style={{ color:"rgba(255,255,255,.5)", fontSize:15, maxWidth:380, lineHeight:1.75, marginBottom:48 }}>
          The all-in-one platform for colleges, students, and companies to manage internships, track skills, and accelerate placements.
        </p>

        <div style={{ display:"flex", gap:40 }}>
          {[["12K+","Students"],["340+","Companies"],["89%","Placement Rate"]].map(([n,l]) => (
            <div key={l}>
              <div style={{ fontSize:28, fontWeight:800, color:"#fff" }}>{n}</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,.4)", textTransform:"uppercase", letterSpacing:".8px", marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div style={{ width:480, display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 48px", background:"#F8FAFC" }}>
        <div className="fade-up" style={{ width:"100%", maxWidth:400 }}>
          <div onClick={onBack} style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"6px 12px 6px 8px",
            borderRadius:20, background:"#EFF6FF", border:"1px solid rgba(26,86,219,.2)",
            fontSize:12, color:"#1D4ED8", fontWeight:600, marginBottom:24, cursor:"pointer" }}>
            <span style={{ width:8, height:8, borderRadius:"50%", background:"#10B981" }} />
            {college.name.length > 35 ? college.name.slice(0,35)+"…" : college.name}
            <span style={{ opacity:.5 }}>✕</span>
          </div>

          <h2 style={{ fontSize:26, fontWeight:800, color:"#0A1628", marginBottom:6 }}>Welcome Back 👋</h2>
          <p style={{ fontSize:14, color:"#64748B", marginBottom:28 }}>Sign in to your InternTrack account</p>

          {/* Role grid */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:24 }}>
            {roles.map(r => (
              <button key={r.id} onClick={() => setRole(r.id)}
                style={{ padding:"12px 10px", borderRadius:10,
                  border: `1.5px solid ${role===r.id ? "#1A56DB" : "#E2E8F0"}`,
                  background: role===r.id ? "#EFF6FF" : "#fff",
                  cursor:"pointer", display:"flex", flexDirection:"column",
                  alignItems:"center", gap:6, transition:"all .15s",
                  boxShadow: role===r.id ? "0 0 0 3px rgba(26,86,219,.12)" : "none",
                  fontFamily:"inherit" }}>
                <span style={{ fontSize:22 }}>{r.icon}</span>
                <span style={{ fontSize:12, fontWeight:700, color: role===r.id ? "#1A56DB" : "#475569" }}>{r.label}</span>
              </button>
            ))}
          </div>

          <FormInput label="Email / Student ID" placeholder="e.g. student@college.edu" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter" && onLogin(role)} />
          <FormInput label="Password" type="password" placeholder="Enter password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter" && onLogin(role)} />

          <Btn onClick={() => onLogin(role)} style={{ width:"100%", padding:"13px 0", fontSize:15, borderRadius:10, marginBottom:20 }}>
            Sign In
          </Btn>

          <p style={{ fontSize:12, color:"#94A3B8", textAlign:"center", marginBottom:10 }}>Quick demo access:</p>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {roles.map(r => (
              <button key={r.id} onClick={() => onLogin(r.id)}
                style={{ padding:"8px", borderRadius:8, border:"1px solid #E2E8F0",
                  background:"#F8FAFC", fontSize:12, fontWeight:700, color:"#475569",
                  cursor:"pointer", fontFamily:"inherit", transition:"all .15s" }}
                onMouseEnter={e=>{ e.target.style.borderColor="#1A56DB"; e.target.style.color="#1A56DB"; e.target.style.background="#EFF6FF"; }}
                onMouseLeave={e=>{ e.target.style.borderColor="#E2E8F0"; e.target.style.color="#475569"; e.target.style.background="#F8FAFC"; }}>
                {r.icon} {r.label} Demo
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const NAV_CONFIG = {
  student: [
    { section:"Main", items:[
      { id:"dashboard",       icon:"🏠", label:"Dashboard" },
      { id:"profile",         icon:"👤", label:"My Profile" },
      { id:"internships",     icon:"💼", label:"Browse Internships" },
      { id:"applications",    icon:"📋", label:"Applications", badge:5 },
      { id:"recommendations", icon:"🤖", label:"AI Recommendations" },
      { id:"skillgap",        icon:"📊", label:"Skill Gap Analysis" },
    ]},
    { section:"Documents", items:[
      { id:"resume",       icon:"📄", label:"Resume & Uploads" },
      { id:"certificates", icon:"🏆", label:"Certificates" },
      { id:"calendar",     icon:"📅", label:"Internship Calendar" },
    ]},
    { section:"Community", items:[
      { id:"ratings", icon:"⭐", label:"Rate Companies" },
    ]},
  ],
  faculty: [
    { section:"Main", items:[
      { id:"dashboard",    icon:"🏠", label:"Dashboard" },
      { id:"students",     icon:"👥", label:"Student Monitor" },
      { id:"verification", icon:"✅", label:"Verify Progress" },
      { id:"feedback",     icon:"💬", label:"Mentor Feedback" },
      { id:"analytics",    icon:"📈", label:"Analytics & Reports" },
    ]},
  ],
  company: [
    { section:"Main", items:[
      { id:"dashboard",      icon:"🏠", label:"Dashboard" },
      { id:"post-intern",    icon:"➕", label:"Post Internship" },
      { id:"applicants",     icon:"👥", label:"Manage Applicants" },
      { id:"filter-domain",  icon:"🔍", label:"Filter by Domain" },
    ]},
  ],
  admin: [
    { section:"Main", items:[
      { id:"dashboard",           icon:"🏠", label:"Dashboard" },
      { id:"colleges",            icon:"🏛️", label:"Manage Colleges" },
      { id:"approvals",           icon:"✅", label:"Approvals", badge:7 },
      { id:"internship-monitor",  icon:"📋", label:"Monitor Internships" },
      { id:"users",               icon:"👥", label:"User Accounts" },
      { id:"reports",             icon:"📊", label:"System Reports" },
    ]},
  ],
};

const USER_META = {
  student: { name:"Arjun Sharma",    abbr:"AS", sub:"Student · CSE 3rd Year" },
  faculty: { name:"Dr. Kavitha R.",  abbr:"KR", sub:"Faculty · Placement Cell" },
  company: { name:"TechCorp HR",     abbr:"TC", sub:"Company · HR Manager" },
  admin:   { name:"Platform Admin",  abbr:"PA", sub:"System Administrator" },
};

const Sidebar = ({ role, activePage, onNav, onLogout }) => {
  const meta = USER_META[role];
  const nav  = NAV_CONFIG[role] || [];

  return (
    <div style={{ width:256, flexShrink:0, background:"#0A1628", minHeight:"100vh",
      display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, bottom:0,
      zIndex:100, overflowY:"auto" }}>

      <div style={{ padding:"22px 18px 18px", borderBottom:"1px solid rgba(255,255,255,.07)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🎓</div>
          <span style={{ fontSize:18, fontWeight:800, color:"#fff" }}>Intern<span style={{ color:"#38BDF8" }}>Track</span></span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
          borderRadius:10, background:"rgba(255,255,255,.06)" }}>
          <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:13, fontWeight:800, color:"#fff", flexShrink:0 }}>{meta.abbr}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#fff", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{meta.name}</div>
            <div style={{ fontSize:10, color:"#38BDF8", fontWeight:700, textTransform:"uppercase", letterSpacing:.5, marginTop:1 }}>{role}</div>
          </div>
        </div>
      </div>

      <nav style={{ flex:1, padding:"8px 10px" }}>
        {nav.map(section => (
          <div key={section.section}>
            <div style={{ fontSize:10, fontWeight:800, color:"rgba(255,255,255,.28)",
              textTransform:"uppercase", letterSpacing:"1px", padding:"14px 8px 5px" }}>
              {section.section}
            </div>
            {section.items.map(item => (
              <button key={item.id} onClick={() => onNav(item.id)}
                style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px",
                  borderRadius:8, cursor:"pointer", marginBottom:2, width:"100%", textAlign:"left",
                  fontFamily:"inherit", fontSize:13.5, fontWeight:500, border:"none",
                  background: activePage===item.id ? "rgba(26,86,219,.4)" : "transparent",
                  color: activePage===item.id ? "#fff" : "rgba(255,255,255,.55)",
                  transition:"all .15s" }}
                onMouseEnter={e=>{ if(activePage!==item.id){ e.currentTarget.style.background="rgba(255,255,255,.07)"; e.currentTarget.style.color="rgba(255,255,255,.85)"; }}}
                onMouseLeave={e=>{ if(activePage!==item.id){ e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(255,255,255,.55)"; }}}>
                <span style={{ fontSize:18, width:20, textAlign:"center", flexShrink:0,
                  color: activePage===item.id ? "#38BDF8" : "inherit" }}>{item.icon}</span>
                <span style={{ flex:1 }}>{item.label}</span>
                {item.badge && (
                  <span style={{ background:"#EF4444", color:"#fff", fontSize:10, fontWeight:800,
                    padding:"2px 6px", borderRadius:10 }}>{item.badge}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ padding:"14px 10px", borderTop:"1px solid rgba(255,255,255,.07)" }}>
        <button onClick={onLogout}
          style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px",
            borderRadius:8, cursor:"pointer", width:"100%", textAlign:"left",
            fontFamily:"inherit", fontSize:13, fontWeight:500, border:"none",
            background:"transparent", color:"rgba(255,255,255,.35)", transition:"color .15s" }}
          onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,.7)"}
          onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.35)"}>
          <span style={{ fontSize:17 }}>🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
};

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
const Topbar = ({ title, crumb, role, notifCount, onNotif }) => {
  const meta = USER_META[role];
  return (
    <div style={{ background:"#fff", borderBottom:"1px solid #E2E8F0", padding:"0 32px",
      height:64, display:"flex", alignItems:"center", justifyContent:"space-between",
      position:"sticky", top:0, zIndex:50 }}>
      <div>
        <div style={{ fontSize:18, fontWeight:800, color:"#0A1628" }}>{title}</div>
        <div style={{ fontSize:11, color:"#94A3B8" }}>{crumb}</div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div onClick={onNotif} style={{ width:38, height:38, borderRadius:10, border:"1.5px solid #E2E8F0",
          background:"#fff", display:"flex", alignItems:"center", justifyContent:"center",
          cursor:"pointer", fontSize:18, position:"relative", transition:"border-color .15s" }}
          onMouseEnter={e=>e.currentTarget.style.borderColor="#1A56DB"}
          onMouseLeave={e=>e.currentTarget.style.borderColor="#E2E8F0"}>
          🔔
          {notifCount > 0 && (
            <span style={{ position:"absolute", top:6, right:6, width:8, height:8,
              background:"#EF4444", borderRadius:"50%", border:"2px solid #fff" }} />
          )}
        </div>
        <div style={{ width:36, height:36, borderRadius:"50%",
          background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:13, fontWeight:800, color:"#fff", cursor:"pointer" }}>{meta.abbr}</div>
      </div>
    </div>
  );
};

// ─── PAGE COMPONENTS ──────────────────────────────────────────────────────────

// Student Dashboard
const StudentDashboard = ({ appliedJobs, onNavigate }) => {
  const [counts, setCounts] = useState([0,0,0]);
  useEffect(() => {
    const targets = [5,8,3];
    const timers = targets.map((t,i) => {
      let c = 0;
      return setInterval(() => {
        c = Math.min(c + Math.ceil(t/18), t);
        setCounts(prev => { const n=[...prev]; n[i]=c; return n; });
        if (c >= t) clearInterval(timers?.[i]);
      }, 50);
    });
    return () => timers.forEach(t => clearInterval(t));
  }, []);

  return (
    <div className="fade-up">
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        <StatCard icon="📋" label="Applications"    value={counts[0]} change="2 this week" up bg="#EFF6FF" />
        <StatCard icon="🏆" label="Certificates"    value={counts[1]} change="1 new"       up bg="#ECFDF5" />
        <StatCard icon="⭐" label="Shortlisted"     value={counts[2]} change="Active"      up bg="#F5F3FF" />
        <StatCard icon="📊" label="Profile Complete" value="78%" change="Strong"           up bg="#FFFBEB" />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
        <Card>
          <CardHeader title="🔥 Recommended Internships" action={<Btn small onClick={()=>onNavigate("recommendations")}>View All</Btn>} />
          <div style={{ padding:"4px 0" }}>
            {INTERNSHIPS.slice(0,3).map(i => (
              <div key={i.id} style={{ display:"flex", alignItems:"center", gap:12,
                padding:"12px 20px", borderBottom:"1px solid #F1F5F9" }}>
                <div style={{ width:38, height:38, borderRadius:10, background:`${i.color}22`,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{i.logo}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{i.role}</div>
                  <div style={{ fontSize:11, color:"#64748B" }}>{i.company} · {i.mode}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#059669" }}>{i.stipend}</div>
                  <Tag c="blue" style={{ marginTop:4, display:"inline-block" }}>{i.domain}</Tag>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="📋 Application Status" action={<Btn small onClick={()=>onNavigate("applications")}>View All</Btn>} />
          <div style={{ padding:"4px 0" }}>
            {APPLICATIONS.slice(0,4).map(a => (
              <div key={a.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                padding:"11px 20px", borderBottom:"1px solid #F1F5F9" }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{a.company}</div>
                  <div style={{ fontSize:11, color:"#94A3B8" }}>{a.role}</div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="🚀 Internship Progress Tracker" />
        <div style={{ padding:"20px 24px" }}>
          <div style={{ display:"flex", position:"relative", marginBottom:20 }}>
            <div style={{ position:"absolute", top:20, left:"6%", right:"6%",
              height:2, background:"#E2E8F0", zIndex:0 }}>
              <div style={{ width:"60%", height:"100%", background:"linear-gradient(90deg,#1A56DB,#0EA5E9)" }} />
            </div>
            {["Profile Setup","Resume Upload","Applied","Shortlisted","Interview","Offer"].map((s,i) => (
              <div key={s} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
                <div style={{ width:40, height:40, borderRadius:"50%", zIndex:1,
                  background: i<4 ? "#1A56DB" : "#fff",
                  border: `2px solid ${i<5 ? "#1A56DB" : "#E2E8F0"}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:14, fontWeight:800,
                  color: i<4 ? "#fff" : i===4 ? "#1A56DB" : "#94A3B8",
                  boxShadow: i===4 ? "0 0 0 4px rgba(26,86,219,.15)" : "none" }}>
                  {i<4?"✓":i+1}
                </div>
                <div style={{ fontSize:10, fontWeight:700, color: i<5?"#1A56DB":"#94A3B8", textAlign:"center", maxWidth:70 }}>{s}</div>
              </div>
            ))}
          </div>
          <div style={{ background:"#EFF6FF", border:"1px solid rgba(26,86,219,.2)", borderRadius:10, padding:"12px 16px" }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#1D4ED8" }}>🎯 Next: Prepare for Google ML Interview</div>
            <div style={{ fontSize:12, color:"#64748B", marginTop:3 }}>Scheduled: Feb 5, 2025 · 10:00 AM · Video Call</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

// Student Profile
const ProfilePage = () => (
  <div className="fade-up">
    <div style={{ background:"linear-gradient(135deg,#0A1628,#0D2D5E)", borderRadius:18,
      padding:28, display:"flex", alignItems:"center", gap:24, marginBottom:24, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", right:-60, top:-60, width:200, height:200, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(56,189,248,.15) 0%,transparent 70%)", pointerEvents:"none" }} />
      <div style={{ width:80, height:80, borderRadius:"50%", background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
        display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, fontWeight:800,
        color:"#fff", border:"3px solid rgba(255,255,255,.25)", flexShrink:0 }}>AS</div>
      <div>
        <div style={{ fontSize:22, fontWeight:800, color:"#fff" }}>Arjun Sharma</div>
        <div style={{ fontSize:13, color:"rgba(255,255,255,.5)", marginTop:3 }}>B.Tech · CSE · 3rd Year · 21CS001</div>
        <div style={{ display:"flex", gap:16, marginTop:10 }}>
          {["📧 arjun@college.edu","📞 +91 98765 43210","📍 Hyderabad"].map(x=>(
            <span key={x} style={{ fontSize:12, color:"rgba(255,255,255,.5)" }}>{x}</span>
          ))}
        </div>
        <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>
          {["CGPA: 8.9","Python Expert","8 Certificates","5 Applications"].map(b=>(
            <span key={b} style={{ padding:"4px 10px", borderRadius:6, fontSize:11, fontWeight:700,
              background:"rgba(255,255,255,.1)", color:"rgba(255,255,255,.75)",
              border:"1px solid rgba(255,255,255,.15)" }}>{b}</span>
          ))}
        </div>
      </div>
      <Btn variant="ghost" style={{ marginLeft:"auto", flexShrink:0 }}>✏️ Edit</Btn>
    </div>

    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
      <Card>
        <CardHeader title="📚 Academic Details" />
        <div style={{ padding:"4px 20px" }}>
          {[["Program","B.Tech – CSE"],["Year","3rd Year (6th Sem)"],["CGPA","8.9 / 10"],["Batch","2021–2025"],["Specialization","AI & Data Science"]].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #F1F5F9" }}>
              <span style={{ fontSize:13, color:"#64748B" }}>{k}</span>
              <span style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{v}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="⚡ Technical Skills" action={<Btn small>+ Add</Btn>} />
        <div style={{ padding:20 }}>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {["Python","Machine Learning","TensorFlow","React.js","Node.js","SQL","Data Analysis","Git","Docker","AWS","Statistics","NLP"].map(s=>(
              <span key={s} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, fontWeight:700,
                background:"#EFF6FF", color:"#1D4ED8", border:"1px solid rgba(26,86,219,.2)" }}>{s}</span>
            ))}
          </div>
        </div>
      </Card>
    </div>

    <Card>
      <CardHeader title="🎯 Completed Courses" />
      <div style={{ padding:20, display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { name:"Deep Learning Specialization",provider:"Coursera",grade:"98%",emoji:"🧠" },
          { name:"AWS Cloud Practitioner",provider:"Amazon",grade:"Certified",emoji:"☁️" },
          { name:"Data Science Bootcamp",provider:"Udemy",grade:"95%",emoji:"📊" },
          { name:"React Advanced Course",provider:"Udemy",grade:"92%",emoji:"⚛️" },
          { name:"SQL Mastery",provider:"Codecademy",grade:"Completed",emoji:"🗄️" },
          { name:"Git & GitHub",provider:"GitHub",grade:"Completed",emoji:"🐙" },
        ].map(c=>(
          <div key={c.name} style={{ background:"#F8FAFC", border:"1px solid #E2E8F0",
            borderRadius:12, padding:16 }}>
            <div style={{ fontSize:26, marginBottom:10 }}>{c.emoji}</div>
            <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{c.name}</div>
            <div style={{ fontSize:12, color:"#64748B", marginTop:3 }}>{c.provider}</div>
            <Tag c="green" style={{ marginTop:10, display:"inline-block" }}>{c.grade}</Tag>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

// Browse Internships
const InternshipsPage = ({ appliedJobs, onApply }) => {
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("");
  const [mode, setMode] = useState("");

  const filtered = INTERNSHIPS.filter(i =>
    (!search || i.role.toLowerCase().includes(search.toLowerCase()) || i.company.toLowerCase().includes(search.toLowerCase())) &&
    (!domain || i.domain === domain) &&
    (!type   || i.type === type) &&
    (!mode   || i.mode === mode)
  );

  return (
    <div className="fade-up">
      <div style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:12,
        padding:"14px 18px", marginBottom:20, display:"flex", flexWrap:"wrap", gap:10 }}>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:16 }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search roles, companies, skills…"
            style={{ width:"100%", padding:"8px 12px 8px 36px", borderRadius:8,
              border:"1.5px solid #E2E8F0", fontSize:13, outline:"none", fontFamily:"inherit" }} />
        </div>
        {[
          { val:domain, set:setDomain, opts:["","AI/ML","Data Science","Web Dev","Software Dev","Research"], label:"All Domains" },
          { val:type,   set:setType,   opts:["","Paid","Unpaid","Performance"],                              label:"All Types" },
          { val:mode,   set:setMode,   opts:["","Remote","Onsite","Hybrid"],                                 label:"All Modes" },
        ].map((f,i) => (
          <select key={i} value={f.val} onChange={e=>f.set(e.target.value)}
            style={{ padding:"8px 12px", borderRadius:8, border:"1.5px solid #E2E8F0",
              fontSize:13, fontFamily:"inherit", color:"#334155", background:"#F8FAFC", cursor:"pointer", outline:"none" }}>
            <option value="">{f.label}</option>
            {f.opts.filter(Boolean).map(o=><option key={o}>{o}</option>)}
          </select>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:16 }}>
        {filtered.map(i => {
          const applied = appliedJobs.has(i.id);
          return (
            <div key={i.id} style={{ background:"#fff", border:"1px solid #E2E8F0",
              borderRadius:18, padding:20, cursor:"pointer", transition:"all .2s",
              position:"relative", overflow:"hidden" }}
              onMouseEnter={e=>{ e.currentTarget.style.boxShadow="0 8px 24px rgba(10,22,40,.1)"; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.borderColor="rgba(26,86,219,.3)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.boxShadow=""; e.currentTarget.style.transform=""; e.currentTarget.style.borderColor="#E2E8F0"; }}>
              <div style={{ position:"absolute", top:0, left:0, right:0, height:3,
                background:`linear-gradient(90deg,${i.color},#0EA5E9)` }} />
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:`${i.color}22`,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{i.logo}</div>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:"#334155" }}>{i.company}</div>
                  <div style={{ fontSize:12, color:"#F59E0B" }}>⭐ {i.rating}</div>
                </div>
                <Tag c={i.type==="Paid"?"green":i.type==="Unpaid"?"red":"yellow"} style={{ marginLeft:"auto" }}>{i.type}</Tag>
              </div>
              <div style={{ fontSize:16, fontWeight:800, color:"#0A1628", marginBottom:10 }}>{i.role}</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:12 }}>
                <Tag c="blue">{i.domain}</Tag>
                <Tag c="gray">{i.mode}</Tag>
                <Tag c="gray">{i.duration}</Tag>
                <Tag c="gray">{i.openings} openings</Tag>
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:14 }}>
                {i.skills.map(s=><Tag key={s} c="purple">{s}</Tag>)}
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                paddingTop:14, borderTop:"1px solid #F1F5F9" }}>
                <span style={{ fontSize:14, fontWeight:800, color:"#059669" }}>{i.stipend}</span>
                {applied
                  ? <StatusBadge status="applied" />
                  : <button onClick={()=>onApply(i.id)}
                      style={{ padding:"7px 16px", borderRadius:8, background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
                        color:"#fff", fontSize:12, fontWeight:800, border:"none", cursor:"pointer", fontFamily:"inherit" }}>
                      Apply Now
                    </button>
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Applications
const ApplicationsPage = () => (
  <div className="fade-up">
    <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap" }}>
      {Object.entries(statusCfg).map(([k,v]) => (
        <div key={k} style={{ flex:1, minWidth:110, background:"#fff", border:"1px solid #E2E8F0",
          borderRadius:12, padding:"14px 16px", textAlign:"center" }}>
          <div style={{ fontSize:22, fontWeight:800, color:"#0A1628" }}>{APPLICATIONS.filter(a=>a.status===k).length}</div>
          <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", letterSpacing:.5, marginTop:4 }}>{v.label}</div>
        </div>
      ))}
    </div>
    <Card>
      <CardHeader title="📋 All Applications" />
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["Company & Role","Domain","Applied","Status","Action"].map(h=>(
              <th key={h} style={{ textAlign:"left", padding:"10px 16px", fontSize:11, fontWeight:700,
                color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, borderBottom:"2px solid #F1F5F9" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {APPLICATIONS.map(a => (
              <tr key={a.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={{ padding:"13px 16px", borderBottom:"1px solid #F1F5F9" }}>
                  <div style={{ fontWeight:700, color:"#0A1628", fontSize:13 }}>{a.company}</div>
                  <div style={{ fontSize:11, color:"#94A3B8" }}>{a.role}</div>
                </td>
                <td style={{ padding:"13px 16px", borderBottom:"1px solid #F1F5F9" }}><Tag c="blue">{a.domain}</Tag></td>
                <td style={{ padding:"13px 16px", borderBottom:"1px solid #F1F5F9", fontSize:13, color:"#64748B" }}>{a.applied}</td>
                <td style={{ padding:"13px 16px", borderBottom:"1px solid #F1F5F9" }}><StatusBadge status={a.status} /></td>
                <td style={{ padding:"13px 16px", borderBottom:"1px solid #F1F5F9" }}>
                  <button style={{ padding:"5px 12px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8",
                    fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);

// AI Recommendations
const RecommendationsPage = ({ appliedJobs, onApply }) => (
  <div className="fade-up">
    <div style={{ background:"linear-gradient(135deg,#0A1628,#0D2D5E)", borderRadius:18,
      padding:24, marginBottom:24, display:"flex", alignItems:"center", gap:20 }}>
      <span style={{ fontSize:48 }}>🤖</span>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:18, fontWeight:800, color:"#fff" }}>AI-Powered Resume Analysis</div>
        <div style={{ fontSize:13, color:"rgba(255,255,255,.5)", marginTop:4 }}>
          Found <strong style={{ color:"#38BDF8" }}>{INTERNSHIPS.length} matching internships</strong> based on your resume
        </div>
        <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
          {["Python","ML","TensorFlow","React","SQL"].map(s=>(
            <span key={s} style={{ background:"rgba(56,189,248,.15)", color:"#38BDF8", fontSize:11,
              fontWeight:700, padding:"3px 9px", borderRadius:6, border:"1px solid rgba(56,189,248,.3)" }}>{s}</span>
          ))}
        </div>
      </div>
    </div>

    {INTERNSHIPS.map((i,idx) => {
      const match = [95,88,82,76,71,68,63,59][idx] || 60;
      const applied = appliedJobs.has(i.id);
      return (
        <div key={i.id} style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:16,
          padding:20, marginBottom:14, display:"flex", gap:16, alignItems:"flex-start",
          transition:"box-shadow .2s" }}
          onMouseEnter={e=>e.currentTarget.style.boxShadow="0 6px 20px rgba(10,22,40,.08)"}
          onMouseLeave={e=>e.currentTarget.style.boxShadow=""}>
          <span style={{ fontSize:28, marginTop:4 }}>{i.logo}</span>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:6 }}>
              <span style={{ fontSize:16, fontWeight:800, color:"#0A1628" }}>{i.role}</span>
              <span style={{ background: match>80?"#ECFDF5":match>65?"#FFFBEB":"#FEF2F2",
                color: match>80?"#059669":match>65?"#B45309":"#DC2626",
                fontSize:12, fontWeight:800, padding:"3px 10px", borderRadius:20 }}>{match}% Match</span>
            </div>
            <div style={{ fontSize:13, color:"#64748B" }}>{i.company} · {i.mode} · {i.duration}</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginTop:10 }}>
              {i.skills.map(s=><Tag key={s} c="blue">{s}</Tag>)}
            </div>
          </div>
          <div style={{ textAlign:"right", flexShrink:0 }}>
            <div style={{ fontSize:15, fontWeight:800, color:"#059669" }}>{i.stipend}</div>
            {applied
              ? <StatusBadge status="applied" />
              : <button onClick={()=>onApply(i.id)} style={{ marginTop:8, padding:"7px 16px", borderRadius:8,
                  background:"linear-gradient(135deg,#1A56DB,#0EA5E9)", color:"#fff", fontSize:12,
                  fontWeight:800, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Apply</button>
            }
          </div>
        </div>
      );
    })}
  </div>
);

// Skill Gap
const SkillGapPage = () => {
  const [bars, setBars] = useState(false);
  useEffect(() => { setTimeout(()=>setBars(true), 100); }, []);

  const gaps = [
    { role:"ML Engineer at Google", match:78, skills:[
      { name:"Python",      have:90, status:"have" },
      { name:"TensorFlow",  have:75, status:"missing" },
      { name:"Deep Learning",have:60,status:"missing" },
      { name:"SQL",         have:80, status:"have" },
      { name:"MLOps",       have:20, status:"missing" },
    ]},
    { role:"Data Scientist at Amazon", match:65, skills:[
      { name:"Python",    have:90, status:"have" },
      { name:"Statistics",have:70, status:"missing" },
      { name:"R Language",have:10, status:"missing" },
      { name:"Tableau",   have:65, status:"missing" },
      { name:"SQL",       have:80, status:"have" },
    ]},
  ];

  return (
    <div className="fade-up">
      <div style={{ background:"#EFF6FF", border:"1px solid rgba(26,86,219,.2)", borderRadius:12,
        padding:"14px 18px", marginBottom:24, display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ fontSize:22 }}>📊</span>
        <div>
          <div style={{ fontWeight:700, color:"#1D4ED8" }}>Skill Gap Analysis</div>
          <div style={{ fontSize:13, color:"#475569", marginTop:2 }}>Compare your skills with internship requirements and find areas to improve.</div>
        </div>
      </div>

      {gaps.map(g => (
        <div key={g.role} style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:16,
          padding:22, marginBottom:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <span style={{ fontSize:16, fontWeight:800, color:"#0A1628" }}>🎯 {g.role}</span>
            <span style={{ background: g.match>75?"#ECFDF5":g.match>60?"#FFFBEB":"#FEF2F2",
              color: g.match>75?"#059669":g.match>60?"#92400E":"#DC2626",
              fontSize:12, fontWeight:800, padding:"4px 12px", borderRadius:20 }}>{g.match}% Match</span>
          </div>
          <div style={{ height:8, background:"#F1F5F9", borderRadius:8, marginBottom:20, overflow:"hidden" }}>
            <div style={{ width: bars?`${g.match}%`:"0%", height:"100%",
              background:"linear-gradient(90deg,#1A56DB,#0EA5E9)", borderRadius:8, transition:"width .8s ease" }} />
          </div>
          {g.skills.map(s => (
            <div key={s.name} style={{ display:"flex", alignItems:"center", gap:14, marginBottom:12 }}>
              <span style={{ width:130, fontSize:13, fontWeight:700, color:"#334155", flexShrink:0 }}>{s.name}</span>
              <div style={{ flex:1, height:8, background:"#F1F5F9", borderRadius:8, overflow:"hidden" }}>
                <div style={{ width: bars?`${s.have}%`:"0%", height:"100%", borderRadius:8,
                  background: s.status==="have"?"#10B981":"#EF4444", transition:"width .6s ease" }} />
              </div>
              <span style={{ width:90, textAlign:"right", fontSize:11, fontWeight:700,
                color: s.status==="have"?"#059669":"#DC2626" }}>
                {s.status==="have"?"✓ You have":"✗ Missing"}
              </span>
            </div>
          ))}
          {g.skills.some(s=>s.status==="missing") && (
            <div style={{ background:"#FFFBEB", border:"1px solid rgba(245,158,11,.2)", borderRadius:10,
              padding:"12px 14px", marginTop:12 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#92400E", marginBottom:8 }}>💡 Suggested Courses</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {g.skills.filter(s=>s.status==="missing").map(s=>(
                  <Tag key={s.name} c="yellow">{s.name} Course →</Tag>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Certificates
const CertificatesPage = () => {
  const certs = [
    { name:"AWS Cloud Practitioner", issuer:"Amazon Web Services", date:"Oct 2024", emoji:"☁️", color:"#FF9900" },
    { name:"TensorFlow Developer", issuer:"Google", date:"Sep 2024", emoji:"🤖", color:"#4285F4" },
    { name:"Data Science Professional", issuer:"IBM", date:"Aug 2024", emoji:"📊", color:"#0062FF" },
    { name:"React Advanced", issuer:"Meta", date:"Jul 2024", emoji:"⚛️", color:"#0668E1" },
    { name:"Git & GitHub Foundations", issuer:"GitHub", date:"Jun 2024", emoji:"🐙", color:"#24292E" },
    { name:"Python for Data Science", issuer:"Coursera", date:"May 2024", emoji:"🐍", color:"#0056D2" },
  ];
  return (
    <div className="fade-up">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#0A1628" }}>🏆 My Certificates</div>
          <div style={{ fontSize:13, color:"#94A3B8", marginTop:2 }}>Verified professional certifications</div>
        </div>
        <Btn small>+ Add Certificate</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {certs.map(c => (
          <div key={c.name} style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:16,
            padding:20, position:"relative", overflow:"hidden", transition:"box-shadow .2s" }}
            onMouseEnter={e=>e.currentTarget.style.boxShadow="var(--shadow)"}
            onMouseLeave={e=>e.currentTarget.style.boxShadow=""}>
            <div style={{ position:"absolute", top:0, left:0, right:0, height:4, background:c.color }} />
            <div style={{ fontSize:36, marginBottom:12 }}>{c.emoji}</div>
            <div style={{ fontSize:14, fontWeight:800, color:"#0A1628" }}>{c.name}</div>
            <div style={{ fontSize:12, color:"#64748B", marginTop:4 }}>{c.issuer}</div>
            <div style={{ fontSize:11, color:"#94A3B8", marginTop:2 }}>Issued: {c.date}</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              marginTop:14, paddingTop:12, borderTop:"1px solid #F1F5F9" }}>
              <StatusBadge status="selected" />
              <button style={{ padding:"5px 12px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8",
                fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>View</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Calendar
const CalendarPage = () => {
  const events = { 5:"Google Interview", 10:"MS Deadline", 15:"Internship Start", 20:"Report Due", 25:"Zepto Interview" };
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const firstDay = 6; const today = 10; const daysInMonth = 31;

  return (
    <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
      <Card>
        <div style={{ padding:"14px 20px", borderBottom:"1px solid #F1F5F9",
          display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <Btn variant="outline" small>←</Btn>
          <span style={{ fontSize:15, fontWeight:800, color:"#0A1628" }}>March 2025</span>
          <Btn variant="outline" small>→</Btn>
        </div>
        <div style={{ padding:16 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2, marginBottom:4 }}>
            {days.map(d => <div key={d} style={{ textAlign:"center", fontSize:10, fontWeight:800, color:"#94A3B8", padding:"6px 2px" }}>{d}</div>)}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
            {Array.from({length:firstDay}, (_,i) => (
              <div key={`p${i}`} style={{ aspectRatio:1, display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:13, color:"#CBD5E1" }}>{31-firstDay+i+1}</div>
            ))}
            {Array.from({length:daysInMonth}, (_,i) => {
              const d = i+1;
              const isToday = d===today;
              const hasEvent = events[d];
              return (
                <div key={d} style={{ aspectRatio:1, display:"flex", flexDirection:"column",
                  alignItems:"center", justifyContent:"center",
                  borderRadius:8, cursor:"pointer", fontSize:13, fontWeight: isToday?800:500,
                  background: isToday?"#1A56DB": hasEvent && d===10?"#FEF2F2":"transparent",
                  color: isToday?"#fff": hasEvent?"#DC2626":"#475569",
                  position:"relative", transition:"background .1s" }}
                  onMouseEnter={e=>{ if(!isToday) e.currentTarget.style.background="#F1F5F9"; }}
                  onMouseLeave={e=>{ if(!isToday) e.currentTarget.style.background=hasEvent&&d===10?"#FEF2F2":"transparent"; }}>
                  {d}
                  {hasEvent && <span style={{ position:"absolute", bottom:3, width:5, height:5,
                    borderRadius:"50%", background: isToday?"#fff":"#10B981" }} />}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="📌 Upcoming Events" />
        <div style={{ padding:"4px 0" }}>
          {Object.entries(events).map(([day, label]) => (
            <div key={day} style={{ display:"flex", alignItems:"center", gap:14,
              padding:"13px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <div style={{ width:40, height:40, borderRadius:10, background:"#EFF6FF",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:18, fontWeight:800, color:"#1D4ED8" }}>{day}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{label}</div>
                <div style={{ fontSize:11, color:"#94A3B8" }}>March {day}, 2025</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Company Ratings
const RatingsPage = ({ onToast }) => {
  const [stars, setStars] = useState({});
  return (
    <div className="fade-up">
      {INTERNSHIPS.slice(0,3).map(i => (
        <div key={i.id} style={{ background:"#fff", border:"1px solid #E2E8F0",
          borderRadius:16, marginBottom:18 }}>
          <div style={{ padding:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
              <div style={{ width:48, height:48, borderRadius:12, background:`${i.color}22`,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>{i.logo}</div>
              <div>
                <div style={{ fontSize:16, fontWeight:800, color:"#0A1628" }}>{i.company}</div>
                <div style={{ fontSize:13, color:"#64748B" }}>{i.role}</div>
              </div>
              <div style={{ marginLeft:"auto", fontSize:13, fontWeight:700, color:"#94A3B8" }}>Overall: {i.rating} ⭐</div>
            </div>
            {[["Work Environment",85],["Learning Opportunities",90],["Mentorship Quality",78],["Overall Experience",88]].map(([label,pct])=>(
              <div key={label} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                <span style={{ width:150, fontSize:13, color:"#475569" }}>{label}</span>
                <div style={{ flex:1, height:6, background:"#F1F5F9", borderRadius:6, overflow:"hidden" }}>
                  <div style={{ width:`${pct}%`, height:"100%", background:"#F59E0B", borderRadius:6 }} />
                </div>
                <span style={{ width:32, textAlign:"right", fontSize:13, fontWeight:700, color:"#334155" }}>{(pct/20).toFixed(1)}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
              marginTop:16, paddingTop:16, borderTop:"1px solid #F1F5F9" }}>
              <div>
                <div style={{ fontSize:12, fontWeight:600, color:"#64748B", marginBottom:6 }}>Your Rating</div>
                <div style={{ display:"flex", gap:4 }}>
                  {[1,2,3,4,5].map(s => (
                    <span key={s} onClick={()=>{ setStars(p=>({...p,[i.id]:s})); onToast(`Rated ${s} stars! ⭐`,"success"); }}
                      style={{ fontSize:22, cursor:"pointer", color: (stars[i.id]||4)>=s?"#F59E0B":"#E2E8F0", transition:"transform .1s" }}
                      onMouseEnter={e=>e.currentTarget.style.transform="scale(1.2)"}
                      onMouseLeave={e=>e.currentTarget.style.transform=""}>★</span>
                  ))}
                </div>
              </div>
              <Btn small onClick={()=>onToast(`Review submitted for ${i.company}! 🌟`,"success")}>Submit Review</Btn>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Faculty Dashboard
const FacultyDashboard = () => (
  <div className="fade-up">
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
      <StatCard icon="👥" label="Students Active"       value={47}    change="3 joined"   up bg="#EFF6FF" />
      <StatCard icon="✅" label="Internships Verified"  value={32}    change="5 this month" up bg="#ECFDF5" />
      <StatCard icon="⏳" label="Pending Verifications" value={8}     change="Needs attention" bg="#FFFBEB" />
      <StatCard icon="📊" label="Placement Rate"        value="84%"   change="6% vs last yr" up bg="#F5F3FF" />
    </div>
    <Card>
      <CardHeader title="👥 Student Internship Overview" />
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>{["Student","Dept","Company","Skills","Status","Action"].map(h=>(
            <th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700,
              color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6,
              background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>
          ))}</tr></thead>
          <tbody>
            {STUDENTS.map(s=>(
              <tr key={s.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  <div style={{ fontWeight:700, color:"#0A1628", fontSize:13 }}>{s.name}</div>
                  <div style={{ fontSize:11, color:"#94A3B8" }}>{s.id}</div>
                </td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><Tag c="gray">{s.dept}</Tag></td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:12, color:"#475569" }}>{s.internship}</td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  {s.skills.slice(0,2).map(sk=><Tag key={sk} c="blue" style={{ marginRight:3 }}>{sk}</Tag>)}
                </td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><StatusBadge status={s.status==="Active"?"selected":"review"} /></td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  <button style={{ padding:"5px 10px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8",
                    fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);

// Analytics
const AnalyticsPage = ({ onToast }) => (
  <div className="fade-up">
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
      <StatCard icon="📈" label="Placement Rate"   value="84%" change="6% vs last year" up bg="#EFF6FF" />
      <StatCard icon="👥" label="Active Interns"   value={47}  change="of 120 eligible" up bg="#ECFDF5" />
      <StatCard icon="🏢" label="Partner Companies" value={28} change="8 new this sem"  up bg="#FFFBEB" />
      <StatCard icon="🏆" label="Certified Students" value={89} change="23 this month"  up bg="#F5F3FF" />
    </div>
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
      <Card>
        <CardHeader title="📊 Internships by Domain" />
        <div style={{ padding:"20px 20px 14px" }}>
          {[["AI/ML",85,75],["Web Dev",70,90],["Data Sci",65,75],["DevOps",40,55],["Research",30,35]].map(([label,v1,v2])=>(
            <div key={label} style={{ marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:700, color:"#334155", marginBottom:5 }}>
                <span>{label}</span><span style={{ color:"#1A56DB" }}>{v1}%</span>
              </div>
              <div style={{ display:"flex", gap:3, height:10, borderRadius:6, overflow:"hidden" }}>
                <div style={{ flex:v1, background:"#1A56DB", borderRadius:"6px 0 0 6px" }} />
                <div style={{ flex:100-v1, background:"#F1F5F9" }} />
              </div>
            </div>
          ))}
          <Btn onClick={()=>onToast("Report exported as PDF!","success")} style={{ width:"100%", marginTop:8 }} small>📥 Export Report</Btn>
        </div>
      </Card>
      <Card>
        <CardHeader title="⚡ Skill Distribution" />
        <div style={{ padding:"20px 20px 14px" }}>
          {[["Python",92],["JavaScript",78],["ML/AI",65],["SQL",82],["Java",55],["React",60]].map(([sk,pct])=>(
            <div key={sk} style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:13, fontWeight:700, color:"#334155" }}>{sk}</span>
                <span style={{ fontSize:12, fontWeight:700, color:"#1A56DB" }}>{pct}%</span>
              </div>
              <div style={{ height:6, background:"#F1F5F9", borderRadius:6, overflow:"hidden" }}>
                <div style={{ width:`${pct}%`, height:"100%", background:"linear-gradient(90deg,#1A56DB,#0EA5E9)", borderRadius:6 }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

// Company Dashboard
const CompanyDashboard = ({ onNavigate }) => (
  <div className="fade-up">
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
      <StatCard icon="📋" label="Active Postings"   value={4}   change="2 closing soon" bg="#EFF6FF" />
      <StatCard icon="👥" label="Total Applicants"  value={127} change="23 new"          up bg="#ECFDF5" />
      <StatCard icon="✅" label="Shortlisted"       value={18}  change="For interviews"  up bg="#F5F3FF" />
      <StatCard icon="🤝" label="Offers Extended"   value={6}   change="2 this week"     up bg="#FFFBEB" />
    </div>
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
      <Card>
        <CardHeader title="📋 Active Postings" action={<Btn small onClick={()=>onNavigate("post-intern")}>+ New</Btn>} />
        <div style={{ padding:"4px 0" }}>
          {INTERNSHIPS.slice(0,4).map(i=>(
            <div key={i.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <span style={{ fontSize:22 }}>{i.logo}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{i.role}</div>
                <div style={{ fontSize:11, color:"#64748B" }}>{i.openings} openings · {i.mode}</div>
              </div>
              <StatusBadge status="selected" />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="👥 Recent Applicants" />
        <div style={{ padding:"4px 0" }}>
          {STUDENTS.slice(0,4).map(s=>(
            <div key={s.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <div style={{ width:34, height:34, borderRadius:"50%",
                background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:12, fontWeight:800, color:"#fff", flexShrink:0 }}>
                {s.name.split(" ").map(w=>w[0]).join("")}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{s.name}</div>
                <div style={{ fontSize:11, color:"#64748B" }}>{s.dept} · CGPA {s.cgpa}</div>
              </div>
              <button style={{ padding:"5px 10px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8",
                fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Review</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

// Post Internship
const PostInternPage = ({ onToast }) => {
  const [form, setForm] = useState({ role:"", domain:"AI/ML", mode:"Remote", duration:"3 Months", openings:"", type:"Paid", stipend:"", deadline:"", skills:"", minCgpa:"", description:"" });
  const f = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div className="fade-up">
      <Card style={{ maxWidth:720, margin:"0 auto" }}>
        <CardHeader title="➕ Post New Internship" />
        <div style={{ padding:24 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            <FormInput label="Role / Position *" placeholder="e.g. Data Science Intern" value={form.role} onChange={e=>f("role",e.target.value)} />
            <FormSelect label="Domain *" value={form.domain} onChange={e=>f("domain",e.target.value)}
              options={["AI/ML","Data Science","Web Development","Software Development","Research","Design"].map(o=>({value:o,label:o}))} />
            <FormSelect label="Mode *" value={form.mode} onChange={e=>f("mode",e.target.value)}
              options={["Remote","Onsite","Hybrid"].map(o=>({value:o,label:o}))} />
            <FormSelect label="Duration *" value={form.duration} onChange={e=>f("duration",e.target.value)}
              options={["1 Month","2 Months","3 Months","4 Months","6 Months"].map(o=>({value:o,label:o}))} />
            <FormInput label="Number of Openings *" type="number" placeholder="5" value={form.openings} onChange={e=>f("openings",e.target.value)} />
            <FormSelect label="Internship Type *" value={form.type} onChange={e=>f("type",e.target.value)}
              options={["Paid","Unpaid","Performance-Based"].map(o=>({value:o,label:o}))} />
            <FormInput label="Stipend / Compensation" placeholder="e.g. ₹30,000/month" value={form.stipend} onChange={e=>f("stipend",e.target.value)} />
            <FormInput label="Application Deadline *" type="date" value={form.deadline} onChange={e=>f("deadline",e.target.value)} />
          </div>
          <FormInput label="Required Skills *" placeholder="e.g. Python, TensorFlow, SQL, Machine Learning" value={form.skills} onChange={e=>f("skills",e.target.value)} />
          <FormInput label="Minimum CGPA" placeholder="e.g. 7.5" value={form.minCgpa} onChange={e=>f("minCgpa",e.target.value)} />
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block", fontSize:13, fontWeight:700, color:"#334155", marginBottom:6 }}>Job Description *</label>
            <textarea value={form.description} onChange={e=>f("description",e.target.value)}
              placeholder="Describe the role, responsibilities, and what the intern will learn…"
              rows={5} style={{ width:"100%", padding:"11px 14px", borderRadius:10,
                border:"1.5px solid #E2E8F0", fontSize:14, fontFamily:"inherit", outline:"none",
                resize:"vertical", color:"#1E293B" }}
              onFocus={e=>e.target.style.borderColor="#1A56DB"}
              onBlur={e=>e.target.style.borderColor="#E2E8F0"} />
          </div>
          <Btn onClick={()=>onToast("Internship posted successfully! 🎉","success")} style={{ width:"100%", padding:"13px 0", fontSize:15 }}>
            🚀 Post Internship
          </Btn>
        </div>
      </Card>
    </div>
  );
};

// Applicants
const ApplicantsPage = ({ onToast }) => (
  <div className="fade-up">
    <div style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:12,
      padding:"12px 16px", marginBottom:18, display:"flex", flexWrap:"wrap", gap:10 }}>
      {[
        { opts:["All Roles","ML Engineer","Data Scientist","SDE"] },
        { opts:["All Statuses","Applied","Shortlisted","Rejected"] },
        { opts:["Sort: Newest","Sort: CGPA High-Low","Sort: Match Score"] },
      ].map((f,i)=>(
        <select key={i} style={{ padding:"7px 12px", borderRadius:8, border:"1.5px solid #E2E8F0",
          fontSize:13, fontFamily:"inherit", color:"#334155", background:"#F8FAFC", cursor:"pointer", outline:"none" }}>
          {f.opts.map(o=><option key={o}>{o}</option>)}
        </select>
      ))}
    </div>
    <Card>
      <CardHeader title={`👥 All Applicants (${STUDENTS.length})`} />
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>{["Applicant","Department","Match Score","CGPA","Applied For","Status","Actions"].map(h=>(
            <th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700,
              color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>
          ))}</tr></thead>
          <tbody>
            {STUDENTS.map((s,i)=>(
              <tr key={s.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:11, fontWeight:800, color:"#fff", flexShrink:0 }}>
                      {s.name.split(" ").map(w=>w[0]).join("")}
                    </div>
                    <div>
                      <div style={{ fontWeight:700, color:"#0A1628", fontSize:13 }}>{s.name}</div>
                      <div style={{ fontSize:11, color:"#94A3B8" }}>{s.id}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><Tag c="gray">{s.dept}</Tag></td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ flex:1, height:6, background:"#F1F5F9", borderRadius:6, minWidth:60, overflow:"hidden" }}>
                      <div style={{ height:"100%", background:"#10B981", width:`${70+i*5}%`, borderRadius:6 }} />
                    </div>
                    <span style={{ fontSize:12, fontWeight:700, color:"#059669" }}>{70+i*5}%</span>
                  </div>
                </td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><strong>{s.cgpa}</strong></td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:12, color:"#475569" }}>ML Intern</td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                  <select style={{ padding:"4px 8px", borderRadius:6, border:"1px solid #E2E8F0", fontSize:12, fontFamily:"inherit" }}
                    onChange={()=>onToast("Status updated!","success")} defaultValue={i<2?"Shortlisted":"Applied"}>
                    {["Applied","Under Review","Shortlisted","Rejected","Selected"].map(o=><option key={o}>{o}</option>)}
                  </select>
                </td>
                <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", display:"flex", gap:5 }}>
                  <button style={{ padding:"5px 10px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8",
                    fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Profile</button>
                  <button onClick={()=>onToast(`${s.name} shortlisted!`,"success")}
                    style={{ padding:"5px 10px", borderRadius:6, background:"#ECFDF5", color:"#059669",
                      fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Shortlist</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);

// Filter by Domain
const FilterDomainPage = ({ onToast }) => {
  const [activeDomain, setActiveDomain] = useState("Data Science");
  const domains = ["All","AI/ML","Data Science","Web Dev","Software Dev","Research","DevOps"];
  return (
    <div className="fade-up">
      <Card style={{ marginBottom:20 }}>
        <CardHeader title="🔍 Filter Applicants by Domain & Skills" />
        <div style={{ padding:20 }}>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
            {domains.map(d=>(
              <button key={d} onClick={()=>{ setActiveDomain(d==="All"?"":d); onToast(`Filtered by: ${d}`,"success"); }}
                style={{ padding:"7px 14px", borderRadius:8, border:"1px solid",
                  fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit", transition:"all .15s",
                  background: (activeDomain===(d==="All"?"":d)) ? "linear-gradient(135deg,#1A56DB,#0EA5E9)" : "#fff",
                  borderColor: (activeDomain===(d==="All"?"":d)) ? "#1A56DB" : "#E2E8F0",
                  color: (activeDomain===(d==="All"?"":d)) ? "#fff" : "#475569" }}>{d}</button>
            ))}
          </div>
          <div style={{ background:"#EFF6FF", border:"1px solid rgba(26,86,219,.15)", borderRadius:8, padding:"12px 16px", fontSize:13, color:"#475569" }}>
            <strong style={{ color:"#1D4ED8" }}>{activeDomain || "All"} domain selected.</strong> Showing students with relevant skills for this domain.
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader title="👥 Matching Applicants" action={<span style={{ fontSize:13, color:"#94A3B8" }}>{STUDENTS.length} found</span>} />
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr>{["Student","Matched Skills","Match Score","CGPA","Action"].map(h=>(
              <th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700,
                color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>
            ))}</tr></thead>
            <tbody>
              {STUDENTS.map((s,i)=>(
                <tr key={s.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                    <div style={{ fontWeight:700, color:"#0A1628", fontSize:13 }}>{s.name}</div>
                    <div style={{ fontSize:11, color:"#94A3B8" }}>{s.dept}</div>
                  </td>
                  <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                    {s.skills.map(sk=><Tag key={sk} c="blue" style={{ marginRight:4 }}>{sk}</Tag>)}
                  </td>
                  <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                    <span style={{ background: i<2?"#ECFDF5":i<4?"#FFFBEB":"#FEF2F2",
                      color: i<2?"#059669":i<4?"#92400E":"#DC2626",
                      fontSize:12, fontWeight:800, padding:"3px 10px", borderRadius:20 }}>
                      {[92,88,76,71,68,65][i]}%
                    </span>
                  </td>
                  <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><strong>{s.cgpa}</strong></td>
                  <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}>
                    <button onClick={()=>onToast(`${s.name} shortlisted!`,"success")}
                      style={{ padding:"5px 12px", borderRadius:6, background:"#ECFDF5", color:"#059669",
                        fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Shortlist</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// Admin Dashboard
const AdminDashboard = ({ onNavigate }) => (
  <div className="fade-up">
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
      <StatCard icon="🏛️" label="Colleges"          value={COLLEGES.length}    change="Across all states" up bg="#EFF6FF" />
      <StatCard icon="👥" label="Total Students"     value="12,4K" change="340 new"            up bg="#ECFDF5" />
      <StatCard icon="🏢" label="Companies"          value={340}   change="18 this month"      up bg="#FFFBEB" />
      <StatCard icon="⏳" label="Pending Approvals"  value={7}     change="Needs review"         bg="#FEF2F2" />
    </div>
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
      <Card>
        <CardHeader title="🏛️ Registered Colleges" action={<Btn small onClick={()=>onNavigate("colleges")}>View All</Btn>} />
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr>{["College","Students","Status"].map(h=>(
              <th key={h} style={{ textAlign:"left", padding:"9px 14px", fontSize:11, fontWeight:700,
                color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>
            ))}</tr></thead>
            <tbody>
              {COLLEGES.slice(0,6).map(c=>(
                <tr key={c.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{ padding:"10px 14px", borderBottom:"1px solid #F1F5F9" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ width:30, height:30, borderRadius:8, background:`${c.color}22`,
                        display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{c.emoji}</div>
                      <div>
                        <div style={{ fontWeight:700, color:"#0A1628", fontSize:12 }}>{c.name.length>30?c.name.slice(0,30)+"…":c.name}</div>
                        <div style={{ fontSize:10, color:"#94A3B8" }}>{c.location}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding:"10px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>{c.students.toLocaleString()}</td>
                  <td style={{ padding:"10px 14px", borderBottom:"1px solid #F1F5F9" }}><StatusBadge status="selected" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <CardHeader title="✅ Pending Approvals" action={<Btn small onClick={()=>onNavigate("approvals")}>View All</Btn>} />
        <div style={{ padding:"4px 0" }}>
          {[...COLLEGES.slice(0,4).map(c=>({ name:c.name.length>30?c.name.slice(0,28)+"…":c.name, type:"College Registration" }))].map((item,i)=>(
            <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#0A1628" }}>{item.name}</div>
                <div style={{ fontSize:11, color:"#94A3B8" }}>{item.type}</div>
              </div>
              <button style={{ padding:"4px 10px", borderRadius:6, background:"#ECFDF5", color:"#059669", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit", marginRight:4 }}>Approve</button>
              <button style={{ padding:"4px 10px", borderRadius:6, background:"#FEF2F2", color:"#DC2626", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Reject</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

// Admin Colleges
const AdminCollegesPage = ({ onToast }) => {
  const [search, setSearch] = useState("");
  const [stateF, setStateF] = useState("");
  const [typeF,  setTypeF]  = useState("");
  const [page,   setPage]   = useState(0);
  const PER_PAGE = 50;

  const filtered = COLLEGES.filter(c => {
    const q = search.toLowerCase();
    return (
      (!q || c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q)) &&
      (!stateF || c.state === stateF) &&
      (!typeF  || c.type === typeF)
    );
  });
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const shown = filtered.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  const typeColor = { IIT:"#F59E0B", NIT:"#10B981", BITS:"#8B5CF6", Central:"#0EA5E9", Private:"#64748B" };

  return (
    <div className="fade-up">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#0A1628" }}>🏛️ Manage Colleges</div>
          <div style={{ fontSize:13, color:"#94A3B8", marginTop:2 }}>
            {COLLEGES.length} institutions · {filtered.length} shown · {Array.from(new Set(COLLEGES.map(c=>c.state))).length} states
          </div>
        </div>
        <Btn small onClick={()=>onToast("Add college dialog opened","success")}>+ Add College</Btn>
      </div>

      {/* Stat pills */}
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
        {Object.entries({IIT:0,NIT:0,BITS:0,Central:0,Private:0}).map(([t])=>{
          const cnt = COLLEGES.filter(c=>c.type===t).length;
          return (
            <div key={t} onClick={()=>{ setTypeF(p=>p===t?"":t); setPage(0); }}
              style={{ padding:"8px 16px", borderRadius:10, cursor:"pointer",
                background: typeF===t ? `${typeColor[t]}18` : "#fff",
                border:`1.5px solid ${typeF===t ? typeColor[t] : "#E2E8F0"}`,
                transition:"all .15s" }}>
              <div style={{ fontSize:16, fontWeight:800, color: typeF===t ? typeColor[t] : "#0A1628" }}>{cnt}</div>
              <div style={{ fontSize:10, fontWeight:700, color: typeF===t ? typeColor[t] : "#94A3B8", textTransform:"uppercase", letterSpacing:.5 }}>{t}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ background:"#fff", border:"1px solid #E2E8F0", borderRadius:12,
        padding:"12px 16px", marginBottom:14, display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", fontSize:14 }}>🔍</span>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}
            placeholder="Search colleges by name or city…"
            style={{ width:"100%", padding:"7px 11px 7px 34px", borderRadius:8,
              border:"1.5px solid #E2E8F0", fontSize:13, outline:"none", fontFamily:"inherit" }}
            onFocus={e=>e.target.style.borderColor="#1A56DB"}
            onBlur={e=>e.target.style.borderColor="#E2E8F0"} />
        </div>
        <select value={stateF} onChange={e=>{setStateF(e.target.value);setPage(0);}}
          style={{ padding:"7px 12px", borderRadius:8, border:"1.5px solid #E2E8F0",
            fontSize:13, fontFamily:"inherit", color:"#334155", background:"#F8FAFC", cursor:"pointer", outline:"none" }}>
          {ALL_STATES.map(s=><option key={s} value={s==="All States"?"":s}>{s}</option>)}
        </select>
        <select value={typeF} onChange={e=>{setTypeF(e.target.value);setPage(0);}}
          style={{ padding:"7px 12px", borderRadius:8, border:"1.5px solid #E2E8F0",
            fontSize:13, fontFamily:"inherit", color:"#334155", background:"#F8FAFC", cursor:"pointer", outline:"none" }}>
          {ALL_TYPES.map(t=><option key={t} value={t==="All Types"?"":t}>{t}</option>)}
        </select>
        {(search||stateF||typeF) && (
          <button onClick={()=>{setSearch("");setStateF("");setTypeF("");setPage(0);}}
            style={{ padding:"7px 12px", borderRadius:8, border:"1px solid #E2E8F0",
              background:"#FEF2F2", color:"#DC2626", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
            Clear ✕
          </button>
        )}
        <span style={{ marginLeft:"auto", fontSize:12, color:"#94A3B8", fontWeight:600 }}>
          {filtered.length} result{filtered.length!==1?"s":""}
        </span>
      </div>

      <Card>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr>{["#","College","Type","State","Location","Students","Actions"].map(h=>(
              <th key={h} style={{ textAlign:"left", padding:"10px 12px", fontSize:10, fontWeight:700,
                color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6,
                background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>
            ))}</tr></thead>
            <tbody>
              {shown.map((c,i)=>(
                <tr key={c.id}
                  onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"}
                  onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9",
                    fontSize:11, color:"#94A3B8", fontWeight:700 }}>
                    {page*PER_PAGE+i+1}
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                      <div style={{ width:30, height:30, borderRadius:7, background:`${c.color}18`,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontSize:14, flexShrink:0 }}>{c.emoji}</div>
                      <div style={{ fontWeight:700, color:"#0A1628", fontSize:12 }}>{c.name}</div>
                    </div>
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9" }}>
                    {c.type && c.type!=="Private" ? (
                      <span style={{ fontSize:10, fontWeight:800, padding:"3px 8px", borderRadius:6,
                        background:`${typeColor[c.type]}18`, color:typeColor[c.type],
                        border:`1px solid ${typeColor[c.type]}40` }}>{c.type}</span>
                    ) : (
                      <span style={{ fontSize:10, color:"#94A3B8" }}>Private</span>
                    )}
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9", fontSize:11, color:"#475569", whiteSpace:"nowrap" }}>
                    {c.state}
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9", fontSize:11, color:"#64748B" }}>
                    {c.location.split(",")[0]}
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9", fontSize:12, fontWeight:600, color:"#334155" }}>
                    {(c.students||0).toLocaleString()}
                  </td>
                  <td style={{ padding:"10px 12px", borderBottom:"1px solid #F1F5F9" }}>
                    <div style={{ display:"flex", gap:4 }}>
                      <button style={{ padding:"4px 9px", borderRadius:5, background:"#EFF6FF",
                        color:"#1D4ED8", fontSize:10, fontWeight:700, border:"none",
                        cursor:"pointer", fontFamily:"inherit" }}>View</button>
                      <button onClick={()=>onToast(`Settings for ${c.name.split(" ")[0]}`,"success")}
                        style={{ padding:"4px 9px", borderRadius:5, background:"#F1F5F9",
                          color:"#475569", fontSize:10, fontWeight:700, border:"none",
                          cursor:"pointer", fontFamily:"inherit" }}>⚙</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding:"14px 16px", borderTop:"1px solid #F1F5F9",
            display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontSize:12, color:"#94A3B8" }}>
              Showing {page*PER_PAGE+1}–{Math.min((page+1)*PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display:"flex", gap:4 }}>
              <button disabled={page===0} onClick={()=>setPage(p=>p-1)}
                style={{ padding:"5px 12px", borderRadius:7, border:"1px solid #E2E8F0",
                  background: page===0?"#F8FAFC":"#fff", color: page===0?"#CBD5E1":"#475569",
                  fontSize:12, fontWeight:700, cursor: page===0?"not-allowed":"pointer", fontFamily:"inherit" }}>← Prev</button>
              {Array.from({length:Math.min(totalPages,7)},(_,i)=>{
                const p2 = totalPages<=7 ? i : Math.max(0,Math.min(page-3,totalPages-7))+i;
                return (
                  <button key={p2} onClick={()=>setPage(p2)}
                    style={{ padding:"5px 10px", borderRadius:7, border:"1px solid",
                      background: page===p2?"#1A56DB":"#fff",
                      borderColor: page===p2?"#1A56DB":"#E2E8F0",
                      color: page===p2?"#fff":"#475569",
                      fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>{p2+1}</button>
                );
              })}
              <button disabled={page===totalPages-1} onClick={()=>setPage(p=>p+1)}
                style={{ padding:"5px 12px", borderRadius:7, border:"1px solid #E2E8F0",
                  background: page===totalPages-1?"#F8FAFC":"#fff",
                  color: page===totalPages-1?"#CBD5E1":"#475569",
                  fontSize:12, fontWeight:700, cursor: page===totalPages-1?"not-allowed":"pointer", fontFamily:"inherit" }}>Next →</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

// Admin Reports
const AdminReportsPage = ({ onToast }) => (
  <div className="fade-up">
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
      <StatCard icon="📊" label="Internships Posted" value={156} change="24 this month" up bg="#EFF6FF" />
      <StatCard icon="✅" label="Completion Rate"    value="78%" change="5%"            up bg="#ECFDF5" />
      <StatCard icon="🏢" label="Active Companies"   value={28}  change="3 this month"  up bg="#FFFBEB" />
      <StatCard icon="📋" label="Skills Validated"   value={342} change="67 this month" up bg="#F5F3FF" />
    </div>
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
      <Card>
        <CardHeader title="📥 Export Reports" />
        <div style={{ padding:"4px 0" }}>
          {[
            { icon:"📊", name:"Internship Participation", desc:"Student data across all colleges" },
            { icon:"🏢", name:"Company Engagement",       desc:"Partner company activity & stats" },
            { icon:"⚡", name:"Skill Distribution",       desc:"Top skills across all students" },
            { icon:"📈", name:"Placement Analytics",      desc:"Rates, domains, and trends" },
          ].map(r=>(
            <div key={r.name} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <span style={{ fontSize:24 }}>{r.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{r.name}</div>
                <div style={{ fontSize:11, color:"#64748B" }}>{r.desc}</div>
              </div>
              <Btn small onClick={()=>onToast(`${r.name} exported!`,"success")}>Export PDF</Btn>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="📈 Monthly Trends" />
        <div style={{ padding:20 }}>
          {["Jan","Feb","Mar","Apr","May","Jun"].map((m,i)=>(
            <div key={m} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
              <span style={{ width:28, fontSize:12, fontWeight:700, color:"#64748B" }}>{m}</span>
              <div style={{ flex:1, height:20, background:"#F1F5F9", borderRadius:6, overflow:"hidden" }}>
                <div style={{ width:`${[45,60,55,70,80,92][i]}%`, height:"100%",
                  background:"linear-gradient(90deg,#1A56DB,#0EA5E9)", borderRadius:6,
                  display:"flex", alignItems:"center", paddingLeft:8 }}>
                  <span style={{ fontSize:10, fontWeight:800, color:"#fff" }}>{[45,60,55,70,80,92][i]}%</span>
                </div>
              </div>
              <span style={{ width:28, textAlign:"right", fontSize:12, fontWeight:800, color:"#0A1628" }}>{[22,31,28,38,47,56][i]}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

// ─── RESUME PAGE with drag-and-drop ──────────────────────────────────────────
const ResumePage = ({ onToast }) => {
  const [dragging, setDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState({ name:"resume_arjun_sharma.pdf", size:"245 KB", date:"Jan 10, 2025" });
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(true);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const allowed = ["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
      onToast("Only PDF, DOC or DOCX files allowed","error"); return;
    }
    if (file.size > 5 * 1024 * 1024) { onToast("File size must be under 5MB","error"); return; }
    const kb = Math.round(file.size / 1024);
    const now = new Date().toLocaleDateString("en-US",{ month:"short", day:"numeric", year:"numeric" });
    setUploadedFile({ name: file.name, size: kb > 1024 ? (kb/1024).toFixed(1)+" MB" : kb+" KB", date: now });
    setAnalyzed(false);
    onToast(`"${file.name}" uploaded successfully!`, "success");
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const triggerAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => { setAnalyzing(false); setAnalyzed(true); onToast("Resume analyzed! Skills extracted ✅","success"); }, 2200);
  };

  const docs = [
    { name:"Offer Letter – Google", type:"Offer Letter", date:"Jan 12, 2025", status:"selected", icon:"📨" },
    { name:"Internship Certificate – Infosys", type:"Certificate", date:"Dec 5, 2024", status:"selected", icon:"🏆" },
    { name:"Progress Report – Q1", type:"Report", date:"Nov 20, 2024", status:"review", icon:"📊" },
    { name:"AWS Cloud Certificate", type:"Certification", date:"Oct 15, 2024", status:"selected", icon:"☁️" },
  ];

  return (
    <div className="fade-up">
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
        {/* Upload card */}
        <Card>
          <CardHeader title="📄 Resume Upload" />
          <div style={{ padding:20 }}>

            {/* Drop zone */}
            <div
              onDragOver={e=>{ e.preventDefault(); setDragging(true); }}
              onDragEnter={e=>{ e.preventDefault(); setDragging(true); }}
              onDragLeave={e=>{ e.preventDefault(); setDragging(false); }}
              onDrop={handleDrop}
              onClick={()=>fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragging ? "#1A56DB" : "#CBD5E1"}`,
                borderRadius:14, padding:"32px 20px", textAlign:"center", cursor:"pointer",
                background: dragging ? "#EFF6FF" : "#FAFBFC",
                transition:"all .2s",
                position:"relative",
              }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor="#1A56DB"; e.currentTarget.style.background="#F0F7FF"; }}
              onMouseLeave={e=>{ if(!dragging){ e.currentTarget.style.borderColor="#CBD5E1"; e.currentTarget.style.background="#FAFBFC"; }}}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display:"none" }}
                onChange={e => handleFile(e.target.files[0])}
              />
              <div style={{ fontSize:44, marginBottom:12, filter: dragging ? "drop-shadow(0 0 8px #1A56DB)" : "none", transition:"filter .2s" }}>
                {dragging ? "📂" : "📤"}
              </div>
              <div style={{ fontSize:15, fontWeight:800, color: dragging ? "#1A56DB" : "#334155", marginBottom:4 }}>
                {dragging ? "Drop your file here!" : "Drag & Drop your Resume"}
              </div>
              <div style={{ fontSize:12.5, color:"#94A3B8", marginBottom:14 }}>
                PDF, DOC, DOCX supported · Max 5 MB
              </div>
              <span style={{ display:"inline-block", padding:"8px 22px", borderRadius:8,
                background:"linear-gradient(135deg,#1A56DB,#0EA5E9)", color:"#fff",
                fontSize:13, fontWeight:700, boxShadow:"0 3px 10px rgba(26,86,219,.3)" }}>
                Browse Files
              </span>
              {dragging && (
                <div style={{ position:"absolute", inset:0, borderRadius:13,
                  background:"rgba(26,86,219,.06)", pointerEvents:"none" }} />
              )}
            </div>

            {/* Uploaded file */}
            {uploadedFile && (
              <div style={{ marginTop:16, padding:"13px 16px",
                background: analyzed ? "#ECFDF5" : "#EFF6FF",
                border: `1px solid ${analyzed ? "rgba(16,185,129,.25)" : "rgba(26,86,219,.2)"}`,
                borderRadius:11, display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:24 }}>{analyzed ? "✅" : "📄"}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:700, color: analyzed ? "#059669" : "#1D4ED8",
                    overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{uploadedFile.name}</div>
                  <div style={{ fontSize:11, color:"#64748B", marginTop:2 }}>
                    Uploaded {uploadedFile.date} · {uploadedFile.size}
                  </div>
                </div>
                {!analyzed && (
                  <button onClick={triggerAnalyze} disabled={analyzing}
                    style={{ padding:"7px 14px", borderRadius:8, border:"none", cursor: analyzing?"not-allowed":"pointer",
                      background: analyzing ? "#E2E8F0" : "linear-gradient(135deg,#1A56DB,#0EA5E9)",
                      color: analyzing ? "#94A3B8" : "#fff", fontSize:12, fontWeight:700, fontFamily:"inherit",
                      display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
                    {analyzing ? (
                      <><span style={{ display:"inline-block", animation:"spin 1s linear infinite" }}>⟳</span> Analyzing…</>
                    ) : "🤖 Analyze"}
                  </button>
                )}
                {analyzed && <StatusBadge status="selected" />}
              </div>
            )}
          </div>
        </Card>

        {/* Analysis results */}
        <Card>
          <CardHeader title="🤖 AI Analysis Results" />
          <div style={{ padding:20 }}>
            {analyzed ? (
              <>
                <div style={{ fontSize:13, fontWeight:700, color:"#475569", marginBottom:10 }}>Extracted Skills</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:7, marginBottom:18 }}>
                  {["Python","TensorFlow","React","SQL","ML","Git","Docker","AWS","NLP","Statistics"].map(s=>(
                    <span key={s} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, fontWeight:700,
                      background:"#EFF6FF", color:"#1D4ED8", border:"1px solid rgba(26,86,219,.2)" }}>{s}</span>
                  ))}
                </div>
                <div style={{ fontSize:13, fontWeight:700, color:"#475569", marginBottom:10 }}>Detected Domains</div>
                <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:18 }}>
                  {["AI/ML","Web Development","Data Science","Cloud"].map(d=><Tag key={d} c="purple">{d}</Tag>)}
                </div>
                <div style={{ background:"#ECFDF5", border:"1px solid rgba(16,185,129,.2)", borderRadius:10, padding:"12px 14px" }}>
                  <div style={{ fontSize:12, fontWeight:700, color:"#059669", marginBottom:4 }}>✅ Analysis Complete</div>
                  <div style={{ fontSize:12, color:"#475569" }}>Found <strong>10 skills</strong> and <strong>4 domains</strong>. <span style={{ color:"#1A56DB", cursor:"pointer", textDecoration:"underline" }}>View recommendations →</span></div>
                </div>
              </>
            ) : (
              analyzing ? (
                <div style={{ textAlign:"center", padding:"32px 0" }}>
                  <div style={{ fontSize:40, marginBottom:12, animation:"spin 2s linear infinite", display:"inline-block" }}>⚙️</div>
                  <div style={{ fontWeight:700, color:"#334155", marginBottom:4 }}>Analyzing your resume…</div>
                  <div style={{ fontSize:12, color:"#94A3B8" }}>Extracting skills, domains, and experience</div>
                  <div style={{ marginTop:20, height:6, background:"#F1F5F9", borderRadius:6, overflow:"hidden" }}>
                    <div style={{ height:"100%", background:"linear-gradient(90deg,#1A56DB,#0EA5E9)",
                      borderRadius:6, animation:"analyzing 2.2s linear forwards", width:"0%" }} />
                  </div>
                  <style>{`@keyframes analyzing { to { width:100%; } } @keyframes spin { to { transform:rotate(360deg); } }`}</style>
                </div>
              ) : (
                <div style={{ textAlign:"center", padding:"32px 0", color:"#94A3B8" }}>
                  <div style={{ fontSize:40, marginBottom:10 }}>🤖</div>
                  <div style={{ fontWeight:700, fontSize:14 }}>Upload your resume to see analysis</div>
                  <div style={{ fontSize:12, marginTop:4 }}>AI will extract skills, domains and suggest matching internships</div>
                </div>
              )
            )}
          </div>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader title="📁 Uploaded Documents" action={<Btn small onClick={()=>{ fileInputRef.current?.click(); onToast("Select a document to upload","success"); }}>+ Upload</Btn>} />
        <div style={{ padding:"4px 0" }}>
          {docs.map(d=>(
            <div key={d.name} style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 20px", borderBottom:"1px solid #F1F5F9" }}>
              <span style={{ fontSize:24 }}>{d.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:700, color:"#0A1628" }}>{d.name}</div>
                <div style={{ fontSize:11, color:"#94A3B8" }}>{d.type} · {d.date}</div>
              </div>
              <StatusBadge status={d.status} />
              <button onClick={()=>onToast(`Viewing ${d.name}`)} style={{ padding:"5px 12px", borderRadius:6,
                background:"#EFF6FF", color:"#1D4ED8", fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>View</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// ─── CHATBOT ──────────────────────────────────────────────────────────────────
const Chatbot = ({ role }) => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id:1, role:"assistant", text:"Hi! 👋 I'm your InternTrack AI assistant. I can help you find internships, analyze skill gaps, answer questions about your applications, or guide you through the platform. How can I help you today?" }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && !minimized) messagesEndRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, open, minimized]);

  useEffect(() => {
    if (open && !minimized) setTimeout(()=>inputRef.current?.focus(), 100);
  }, [open, minimized]);

  const systemPrompt = `You are an intelligent AI assistant embedded in InternTrack — a college internship management platform. 
The current user role is: ${role || "student"}.
You help students find internships, understand skill gaps, track applications, and navigate the platform.
You help faculty monitor student progress and generate reports.
You help companies post internships and filter candidates.
You help admins manage the platform.

Available internships: Google ML Engineer, Microsoft SDE, Amazon Data Science, Zepto Frontend, ISRO Research, PhonePe Backend, Swiggy Data Analyst, Infosys Full Stack.

Keep answers concise, friendly, and helpful. Use bullet points for lists. Avoid lengthy responses — be direct and actionable. If asked about platform features, explain them clearly.`;

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const userMsg = { id: Date.now(), role:"user", text };
    setMessages(p => [...p, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = [...messages, userMsg].map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system: systemPrompt,
          messages: history,
        })
      });
      const data = await res.json();
      const reply = data.content?.map(b=>b.text||"").join("") || "Sorry, I couldn't process that. Please try again.";
      setMessages(p => [...p, { id:Date.now()+1, role:"assistant", text: reply }]);
    } catch(e) {
      setMessages(p => [...p, { id:Date.now()+1, role:"assistant", text:"Sorry, I'm having trouble connecting right now. Please try again shortly." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = e => { if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); sendMessage(); }};

  const suggestions = [
    "Show me AI/ML internships",
    "What skills am I missing?",
    "How to track my application?",
    "Best internships for CSE?",
  ];

  const formatText = (text) => {
    // Convert markdown-like bold and bullets to styled spans
    return text.split('\n').map((line, i) => {
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return <div key={i} style={{ display:"flex", gap:6, marginBottom:2 }}><span style={{ color:"#1A56DB", flexShrink:0 }}>•</span><span>{line.slice(2)}</span></div>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <div key={i} style={{ fontWeight:800, color:"#0A1628", marginTop:4 }}>{line.slice(2,-2)}</div>;
      }
      return <div key={i} style={{ marginBottom: line ? 2 : 6 }}>{line}</div>;
    });
  };

  return (
    <>
      {/* FAB */}
      {!open && (
        <button onClick={()=>setOpen(true)}
          className="scale-in"
          style={{
            position:"fixed", bottom:28, right:28, zIndex:800,
            width:58, height:58, borderRadius:"50%",
            background:"linear-gradient(135deg,#1A56DB,#0EA5E9)",
            border:"none", cursor:"pointer",
            boxShadow:"0 6px 24px rgba(26,86,219,.5), 0 2px 8px rgba(0,0,0,.15)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:26, transition:"transform .2s, box-shadow .2s",
          }}
          onMouseEnter={e=>{ e.currentTarget.style.transform="scale(1.1)"; e.currentTarget.style.boxShadow="0 10px 32px rgba(26,86,219,.6)"; }}
          onMouseLeave={e=>{ e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="0 6px 24px rgba(26,86,219,.5)"; }}
          title="Open AI Assistant"
        >
          🤖
          <span style={{ position:"absolute", top:2, right:2, width:14, height:14,
            background:"#10B981", borderRadius:"50%", border:"2px solid #fff",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:7, fontWeight:800, color:"#fff" }}>✓</span>
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div className="scale-in" style={{
          position:"fixed", bottom:24, right:24, zIndex:800,
          width:380, borderRadius:20,
          boxShadow:"0 24px 64px rgba(10,22,40,.22), 0 4px 16px rgba(0,0,0,.1)",
          display:"flex", flexDirection:"column",
          overflow:"hidden", border:"1px solid rgba(26,86,219,.15)",
          height: minimized ? "auto" : 560,
          transition:"height .3s cubic-bezier(.16,1,.3,1)",
          background:"#fff",
        }}>

          {/* Header */}
          <div style={{
            background:"linear-gradient(135deg,#0A1628,#0D2D5E)",
            padding:"14px 18px",
            display:"flex", alignItems:"center", gap:12, flexShrink:0,
          }}>
            <div style={{ width:38, height:38, borderRadius:"50%",
              background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:18, flexShrink:0, boxShadow:"0 2px 8px rgba(26,86,219,.4)" }}>🤖</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:800, fontSize:14, color:"#fff" }}>InternTrack AI</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,.5)", display:"flex", alignItems:"center", gap:5, marginTop:1 }}>
                <span style={{ width:7, height:7, borderRadius:"50%", background:"#10B981", display:"inline-block" }} />
                Online · {cap(role||"student")} assistant
              </div>
            </div>
            <div style={{ display:"flex", gap:4 }}>
              <button onClick={()=>setMinimized(p=>!p)}
                style={{ width:28, height:28, borderRadius:8, border:"none", cursor:"pointer",
                  background:"rgba(255,255,255,.1)", color:"rgba(255,255,255,.7)", fontSize:14,
                  display:"flex", alignItems:"center", justifyContent:"center", transition:"background .15s" }}
                onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.2)"}
                onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.1)"}>
                {minimized ? "⬆" : "⬇"}
              </button>
              <button onClick={()=>{ setOpen(false); setMinimized(false); }}
                style={{ width:28, height:28, borderRadius:8, border:"none", cursor:"pointer",
                  background:"rgba(255,255,255,.1)", color:"rgba(255,255,255,.7)", fontSize:16,
                  display:"flex", alignItems:"center", justifyContent:"center", transition:"background .15s" }}
                onMouseEnter={e=>e.currentTarget.style.background="rgba(220,38,38,.4)"}
                onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.1)"}>
                ✕
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div style={{ flex:1, overflowY:"auto", padding:"16px 14px", display:"flex", flexDirection:"column", gap:12,
                background:"#F8FAFC" }}>
                {messages.map(m => (
                  <div key={m.id} style={{ display:"flex", gap:8,
                    flexDirection: m.role==="user" ? "row-reverse" : "row",
                    alignItems:"flex-end" }}>
                    {m.role==="assistant" && (
                      <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
                        display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0 }}>🤖</div>
                    )}
                    <div style={{
                      maxWidth:"82%", padding:"10px 14px", borderRadius: m.role==="user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background: m.role==="user" ? "linear-gradient(135deg,#1A56DB,#0EA5E9)" : "#fff",
                      color: m.role==="user" ? "#fff" : "#1E293B",
                      fontSize:13, lineHeight:1.55, fontWeight:400,
                      boxShadow: m.role==="user" ? "0 2px 8px rgba(26,86,219,.3)" : "0 1px 3px rgba(0,0,0,.08)",
                      border: m.role==="assistant" ? "1px solid #F1F5F9" : "none",
                    }}>
                      {m.role==="assistant" ? formatText(m.text) : m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
                    <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#1A56DB,#38BDF8)",
                      display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0 }}>🤖</div>
                    <div style={{ padding:"12px 16px", borderRadius:"16px 16px 16px 4px",
                      background:"#fff", border:"1px solid #F1F5F9", boxShadow:"0 1px 3px rgba(0,0,0,.08)",
                      display:"flex", gap:5, alignItems:"center" }}>
                      {[0,1,2].map(i=>(
                        <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#94A3B8",
                          display:"inline-block",
                          animation:`pulse 1.4s ease ${i*0.2}s infinite` }} />
                      ))}
                      <style>{`@keyframes pulse { 0%,80%,100%{transform:scale(.8);opacity:.4} 40%{transform:scale(1);opacity:1} }`}</style>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions — only show if just one message */}
              {messages.length === 1 && (
                <div style={{ padding:"10px 14px 6px", background:"#F8FAFC", display:"flex", flexWrap:"wrap", gap:6, borderTop:"1px solid #F1F5F9" }}>
                  {suggestions.map(s => (
                    <button key={s} onClick={()=>{ setInput(s); setTimeout(()=>inputRef.current?.focus(),50); }}
                      style={{ padding:"5px 11px", borderRadius:20, border:"1px solid rgba(26,86,219,.25)",
                        background:"#EFF6FF", color:"#1D4ED8", fontSize:11.5, fontWeight:600, cursor:"pointer",
                        fontFamily:"inherit", transition:"all .15s" }}
                      onMouseEnter={e=>{ e.currentTarget.style.background="#1A56DB"; e.currentTarget.style.color="#fff"; }}
                      onMouseLeave={e=>{ e.currentTarget.style.background="#EFF6FF"; e.currentTarget.style.color="#1D4ED8"; }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div style={{ padding:"12px 14px", background:"#fff", borderTop:"1px solid #F1F5F9",
                display:"flex", gap:8, alignItems:"flex-end", flexShrink:0 }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e=>setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask me anything about internships…"
                  rows={1}
                  style={{ flex:1, padding:"10px 13px", borderRadius:12,
                    border:"1.5px solid #E2E8F0", background:"#F8FAFC",
                    fontSize:13, fontFamily:"inherit", outline:"none", resize:"none",
                    color:"#1E293B", lineHeight:1.5, maxHeight:100, overflowY:"auto",
                    transition:"border .15s" }}
                  onFocus={e=>e.target.style.borderColor="#1A56DB"}
                  onBlur={e=>e.target.style.borderColor="#E2E8F0"}
                  onInput={e=>{ e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight,100)+"px"; }}
                />
                <button onClick={sendMessage} disabled={!input.trim() || loading}
                  style={{ width:40, height:40, borderRadius:12, border:"none", cursor: input.trim()&&!loading?"pointer":"not-allowed",
                    background: input.trim()&&!loading ? "linear-gradient(135deg,#1A56DB,#0EA5E9)" : "#E2E8F0",
                    color: input.trim()&&!loading ? "#fff" : "#94A3B8",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:18, transition:"all .15s", flexShrink:0 }}>
                  {loading ? <span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>⟳</span> : "➤"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};


const PAGE_TITLES = {
  dashboard:"Dashboard", profile:"My Profile", internships:"Browse Internships",
  applications:"Application Tracker", recommendations:"AI Recommendations",
  skillgap:"Skill Gap Analysis", resume:"Resume & Documents", certificates:"Certificates",
  calendar:"Internship Calendar", ratings:"Rate Companies",
  students:"Student Monitor", verification:"Verify Progress", feedback:"Mentor Feedback", analytics:"Analytics & Reports",
  "post-intern":"Post Internship", applicants:"Manage Applicants", "filter-domain":"Filter by Domain",
  colleges:"Manage Colleges", approvals:"Approvals", "internship-monitor":"Monitor Internships",
  users:"User Accounts", reports:"System Reports",
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function InternTrack() {
  const [screen, setScreen]         = useState("institution");
  const [college, setCollege]       = useState(null);
  const [role, setRole]             = useState(null);
  const [page, setPage]             = useState("dashboard");
  const [notifs, setNotifs]         = useState(NOTIFICATIONS_DATA);
  const [notifOpen, setNotifOpen]   = useState(false);
  const [toasts, setToasts]         = useState([]);
  const [appliedJobs, setAppliedJobs] = useState(new Set([1,3]));

  const toast = useCallback((msg, type="") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3200);
  }, []);

  const handleApply = useCallback(id => {
    setAppliedJobs(p => new Set([...p, id]));
    toast("Application submitted! 🎉","success");
  }, [toast]);

  const handleLogin = useCallback(r => {
    setRole(r);
    setPage("dashboard");
    setScreen("app");
    toast(`Logged in as ${cap(r)} 🎉`,"success");
  }, [toast]);

  const handleLogout = useCallback(() => {
    setScreen("institution");
    setRole(null);
    setCollege(null);
    setPage("dashboard");
  }, []);

  const unread = notifs.filter(n=>n.unread).length;

  const markRead = id => setNotifs(p => p.map(n => n.id===id?{...n,unread:false}:n));
  const clearAll = () => { setNotifs(p => p.map(n=>({...n,unread:false}))); toast("All marked as read"); };

  // Page renderer
  const renderPage = () => {
    const props = { onToast:toast, onNavigate:setPage, appliedJobs, onApply:handleApply };
    if (role==="student") {
      const map = {
        dashboard:      <StudentDashboard  {...props} />,
        profile:        <ProfilePage />,
        internships:    <InternshipsPage   {...props} />,
        applications:   <ApplicationsPage />,
        recommendations:<RecommendationsPage {...props} />,
        skillgap:       <SkillGapPage />,
        certificates:   <CertificatesPage />,
        calendar:       <CalendarPage />,
        ratings:        <RatingsPage       {...props} />,
        resume: <ResumePage onToast={toast} />,
      };
      return map[page] || <div className="fade-up"><div style={{ textAlign:"center", padding:60, fontSize:36 }}>🚧<br/><span style={{ fontSize:16, color:"#94A3B8", fontWeight:700 }}>Coming Soon</span></div></div>;
    }
    if (role==="faculty") {
      const map = {
        dashboard:    <FacultyDashboard />,
        students:     <div className="fade-up"><Card><CardHeader title="👥 Student Monitor" /><div style={{ padding:20 }}><p style={{ color:"#64748B" }}>Full student monitoring table — see Dashboard for overview.</p></div></Card></div>,
        verification: <div className="fade-up"><Card><CardHeader title="✅ Verify Progress" /><div style={{ padding:20 }}>{STUDENTS.filter(s=>s.status==="Active").map(s=><div key={s.id} style={{ padding:"14px 0", borderBottom:"1px solid #F1F5F9", display:"flex", justifyContent:"space-between", alignItems:"center" }}><div><div style={{ fontWeight:700, color:"#0A1628" }}>{s.name}</div><div style={{ fontSize:12, color:"#64748B" }}>{s.internship}</div></div><div style={{ display:"flex", gap:6 }}><button onClick={()=>toast(`Verified ${s.name}!`,"success")} style={{ padding:"6px 12px", borderRadius:6, background:"#ECFDF5", color:"#059669", fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Verify</button><button style={{ padding:"6px 12px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8", fontSize:12, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>View</button></div></div>)}</div></Card></div>,
        analytics:    <AnalyticsPage {...props} />,
        feedback:     <div className="fade-up"><Card style={{ maxWidth:600 }}><CardHeader title="💬 Mentor Feedback" /><div style={{ padding:20 }}><FormSelect label="Select Student" options={STUDENTS.map(s=>s.name)} /><FormSelect label="Performance" options={["Excellent","Good","Average","Below Average"]} /><FormInput label="Skills Validated" placeholder="e.g. Python, ML" /><div style={{ marginBottom:16 }}><label style={{ fontSize:13, fontWeight:700, color:"#334155", display:"block", marginBottom:6 }}>Comments</label><textarea rows={4} placeholder="Write feedback…" style={{ width:"100%", padding:"11px 14px", borderRadius:10, border:"1.5px solid #E2E8F0", fontSize:14, fontFamily:"inherit", outline:"none", resize:"vertical" }} /></div><Btn onClick={()=>toast("Feedback submitted! ✅","success")} style={{ width:"100%" }}>Submit Feedback</Btn></div></Card></div>,
      };
      return map[page] || map.dashboard;
    }
    if (role==="company") {
      const map = {
        dashboard:      <CompanyDashboard {...props} />,
        "post-intern":  <PostInternPage   {...props} />,
        applicants:     <ApplicantsPage   {...props} />,
        "filter-domain":<FilterDomainPage {...props} />,
      };
      return map[page] || map.dashboard;
    }
    if (role==="admin") {
      const map = {
        dashboard:          <AdminDashboard {...props} />,
        colleges:           <AdminCollegesPage {...props} />,
        reports:            <AdminReportsPage  {...props} />,
        approvals: (
          <div className="fade-up">
            <div style={{ fontSize:20, fontWeight:800, color:"#0A1628", marginBottom:20 }}>✅ Pending Approvals <span style={{ fontSize:14, color:"#94A3B8", fontWeight:400 }}>— 7 items need review</span></div>
            <Card>
              <CardHeader title="🏢 Company Registrations" />
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr>{["Company","Industry","Location","Submitted","Actions"].map(h=><th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700, color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {[{name:"StartupXYZ",industry:"Fintech",location:"Mumbai"},{name:"NewTech Pvt Ltd",industry:"IoT",location:"Pune"}].map(c=>(
                      <tr key={c.name} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontWeight:700, color:"#0A1628", fontSize:13 }}>{c.name}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>{c.industry}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13, color:"#64748B" }}>{c.location}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13, color:"#64748B" }}>Jan 25, 2025</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", display:"flex", gap:6 }}>
                          <button onClick={()=>toast(`${c.name} approved!`,"success")} style={{ padding:"5px 10px", borderRadius:6, background:"#ECFDF5", color:"#059669", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Approve</button>
                          <button onClick={()=>toast(`${c.name} rejected`,"error")} style={{ padding:"5px 10px", borderRadius:6, background:"#FEF2F2", color:"#DC2626", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Reject</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        ),
        "internship-monitor": (
          <div className="fade-up">
            <Card>
              <CardHeader title="📋 Monitor All Internships" />
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr>{["Internship","Company","Domain","Type","Status","Actions"].map(h=><th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700, color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {INTERNSHIPS.map(i=>(
                      <tr key={i.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><div style={{ fontWeight:700, color:"#0A1628", fontSize:13 }}>{i.role}</div><div style={{ fontSize:11, color:"#94A3B8" }}>{i.mode} · {i.duration}</div></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>{i.logo} {i.company}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><Tag c="blue">{i.domain}</Tag></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><Tag c={i.type==="Paid"?"green":i.type==="Unpaid"?"red":"yellow"}>{i.type}</Tag></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><StatusBadge status="selected" /></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", display:"flex", gap:5 }}>
                          <button style={{ padding:"4px 10px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>View</button>
                          <button onClick={()=>toast("Internship flagged","error")} style={{ padding:"4px 10px", borderRadius:6, background:"#FEF2F2", color:"#DC2626", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Flag</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        ),
        users: (
          <div className="fade-up">
            <Card>
              <CardHeader title="👥 User Accounts" action={<Btn small onClick={()=>toast("Add user dialog","success")}>+ Add User</Btn>} />
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr>{["Name","ID","Role","Department","Status","Actions"].map(h=><th key={h} style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:700, color:"#94A3B8", textTransform:"uppercase", letterSpacing:.6, background:"#F8FAFC", borderBottom:"1px solid #E2E8F0" }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {[...STUDENTS.map(s=>({name:s.name,id:s.id,role:"Student",dept:s.dept})),
                      {name:"Dr. Kavitha R.",id:"FAC001",role:"Faculty",dept:"CSE"},
                      {name:"TechCorp HR",id:"COM001",role:"Company",dept:"HR"}
                    ].map(u=>(
                      <tr key={u.id} onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontWeight:700, color:"#0A1628", fontSize:13 }}>{u.name}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontFamily:"monospace", fontSize:12, color:"#64748B" }}>{u.id}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><Tag c={u.role==="Student"?"blue":u.role==="Faculty"?"purple":"green"}>{u.role}</Tag></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", fontSize:13 }}>{u.dept}</td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9" }}><StatusBadge status="selected" /></td>
                        <td style={{ padding:"12px 14px", borderBottom:"1px solid #F1F5F9", display:"flex", gap:5 }}>
                          <button style={{ padding:"4px 10px", borderRadius:6, background:"#EFF6FF", color:"#1D4ED8", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Edit</button>
                          <button onClick={()=>toast("User deactivated","error")} style={{ padding:"4px 10px", borderRadius:6, background:"#FEF2F2", color:"#DC2626", fontSize:11, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit" }}>Deactivate</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        ),
      };
      return map[page] || map.dashboard;
    }
    return null;
  };

  // ── RENDER ──────────────────────────────────────────────────────────────────
  if (screen === "institution") return (
    <>
      <InstitutionScreen onContinue={c=>{ setCollege(c); setScreen("login"); }} />
      <Toast toasts={toasts} />
    </>
  );

  if (screen === "login") return (
    <>
      <LoginScreen college={college} onLogin={handleLogin} onBack={()=>setScreen("institution")} />
      <Toast toasts={toasts} />
    </>
  );

  return (
    <div style={{ display:"flex", minHeight:"100vh" }}>
      <Sidebar role={role} activePage={page} onNav={p=>{ setPage(p); setNotifOpen(false); }} onLogout={handleLogout} />

      <div style={{ marginLeft:256, flex:1, display:"flex", flexDirection:"column", minHeight:"100vh" }}>
        <Topbar
          title={PAGE_TITLES[page] || page}
          crumb={`InternTrack · ${PAGE_TITLES[page] || page}`}
          role={role}
          notifCount={unread}
          onNotif={()=>setNotifOpen(p=>!p)}
        />
        <div style={{ flex:1, padding:"28px 32px" }}>
          {renderPage()}
        </div>
      </div>

      {notifOpen && (
        <NotifPanel notifs={notifs} onMark={markRead} onClearAll={clearAll} onClose={()=>setNotifOpen(false)} />
      )}

      <Chatbot role={role} />
      <Toast toasts={toasts} />
    </div>
  );
}
