// Major Indian cities mapped to their state/UT, for the channel-partner
// form: picking a city auto-fills the state. Duplicate city names are
// disambiguated by state in the dropdown label.
const RAW = `
Andhra Pradesh: Visakhapatnam, Vijayawada, Guntur, Nellore, Kurnool, Rajahmundry, Tirupati, Kakinada, Kadapa, Anantapur
Arunachal Pradesh: Itanagar, Naharlagun
Assam: Guwahati, Silchar, Dibrugarh, Jorhat, Nagaon, Tinsukia
Bihar: Patna, Gaya, Bhagalpur, Muzaffarpur, Purnia, Darbhanga, Ara, Begusarai
Chhattisgarh: Raipur, Bhilai, Bilaspur, Korba, Durg, Rajnandgaon
Goa: Panaji, Margao, Vasco da Gama, Mapusa
Gujarat: Ahmedabad, Surat, Vadodara, Rajkot, Bhavnagar, Jamnagar, Gandhinagar, Junagadh, Anand, Nadiad
Haryana: Gurugram, Faridabad, Panipat, Ambala, Karnal, Rohtak, Hisar, Sonipat, Panchkula
Himachal Pradesh: Shimla, Dharamshala, Solan, Mandi, Baddi
Jharkhand: Ranchi, Jamshedpur, Dhanbad, Bokaro, Hazaribagh, Deoghar
Karnataka: Bengaluru, Mysuru, Hubballi, Mangaluru, Belagavi, Davanagere, Ballari, Vijayapura, Shivamogga, Tumakuru
Kerala: Thiruvananthapuram, Kochi, Kozhikode, Thrissur, Kollam, Palakkad, Alappuzha, Kannur, Kottayam
Madhya Pradesh: Indore, Bhopal, Jabalpur, Gwalior, Ujjain, Sagar, Dewas, Satna, Ratlam, Rewa
Maharashtra: Mumbai, Pune, Nagpur, Nashik, Thane, Aurangabad, Solapur, Amravati, Kolhapur, Nanded, Sangli, Akola, Jalgaon
Manipur: Imphal
Meghalaya: Shillong
Mizoram: Aizawl
Nagaland: Kohima, Dimapur
Odisha: Bhubaneswar, Cuttack, Rourkela, Berhampur, Sambalpur, Puri
Punjab: Ludhiana, Amritsar, Jalandhar, Patiala, Bathinda, Mohali, Pathankot
Rajasthan: Jaipur, Jodhpur, Kota, Bikaner, Ajmer, Udaipur, Bhilwara, Alwar, Bharatpur, Sikar
Sikkim: Gangtok
Tamil Nadu: Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem, Tirunelveli, Tiruppur, Vellore, Erode, Thoothukudi, Dindigul, Thanjavur
Telangana: Hyderabad, Warangal, Nizamabad, Karimnagar, Khammam, Ramagundam
Tripura: Agartala
Uttar Pradesh: Lucknow, Kanpur, Ghaziabad, Agra, Varanasi, Meerut, Prayagraj, Bareilly, Aligarh, Moradabad, Saharanpur, Gorakhpur, Noida, Firozabad, Jhansi, Mathura
Uttarakhand: Dehradun, Haridwar, Roorkee, Haldwani, Rudrapur
West Bengal: Kolkata, Howrah, Durgapur, Asansol, Siliguri, Bardhaman, Malda, Kharagpur
Andaman and Nicobar Islands: Port Blair
Chandigarh: Chandigarh
Dadra and Nagar Haveli and Daman and Diu: Daman, Silvassa
Delhi: New Delhi, Delhi
Jammu and Kashmir: Srinagar, Jammu, Anantnag, Baramulla
Ladakh: Leh, Kargil
Lakshadweep: Kavaratti
Puducherry: Puducherry, Karaikal
`;

export const INDIAN_CITIES = RAW.trim().split('\n').flatMap((line) => {
  const idx = line.indexOf(':');
  const state = line.slice(0, idx).trim();
  return line.slice(idx + 1).split(',').map((city) => ({ city: city.trim(), state }));
}).sort((a, b) => a.city.localeCompare(b.city) || a.state.localeCompare(b.state));
