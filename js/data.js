/* Data bersama (angka dan referensi persis dari artikel) */
window.DATA = {
  refs: [
    'A. K. Vuppaladadiyam, N. Merayo, P. Prinsen, R. Luque, A. Blanco, and M. Zhao, "A review on greywater reuse: Quality, risks, barriers and global scenarios," Reviews in Environmental Science and Bio/Technology, vol. 18, no. 1, pp. 77–99, 2019, doi: 10.1007/s11157-018-9487-9.',
    'M. Khajvand, A. K. Mostafazadeh, P. Drogui, and R. D. Tyagi, "Management of greywater: Environmental impact, treatment, resource recovery, water recycling, and decentralization," Water Science and Technology, vol. 86, no. 5, pp. 909–937, 2022, doi: 10.2166/wst.2022.226.',
    'U. Risma and D. Perwita Sari, "Integrating green building principles and Islamic jurisprudence (fiqh) in ablution wastewater reuse for urban mosques in Indonesia," Border: Jurnal Arsitektur, vol. 7, no. 2, pp. 163–176, 2025, doi: 10.33005/border.v7i2.1299.',
    'M. Mudofir, M. Taufik, I. H. Rusdan, W. D. Silviani, and P. Purwono, "Physicochemical and microbial characteristics and social perception of treated ablution wastewater reuse in Solo, Indonesia," International Journal of Sustainable Development and Planning, vol. 18, no. 2, pp. 573–582, 2023, doi: 10.18280/ijsdp.180227.',
    'M. Shafiquzzaman, S. K. Alharbi, H. Haider, S. S. AlSaleem, and A. R. Ghumman, "Development and evaluation of treatment options for recycling ablution greywater," International Journal of Environmental Science and Technology, vol. 17, no. 3, pp. 1225–1238, 2020, doi: 10.1007/s13762-019-02537-7.',
    'H. A. Ali, F. M. Jasim, D. T. Hammody, H. S. Sharqi, and M. B. Farhan, "Sustainable closed-loop reuse of high-load ablution greywater via optimized multi-stage filtration in Ramadi, Iraq," ECOPERSIA, vol. 14, no. 3, pp. 255–276, 2026, doi: 10.48311/ecopersia.2026.120335.82897.',
    'P. Budeli and L. L. Sibali, "Greywater reuse: Contaminant profile, health implications, and sustainable solutions," International Journal of Environmental Research and Public Health, vol. 22, no. 5, Art. no. 740, pp. 1–28, 2025, doi: 10.3390/ijerph22050740.',
    'I. N. Shaikh and M. M. Ahammed, "Granular media filtration for on-site treatment of greywater: A review," Water Science and Technology, vol. 86, no. 5, pp. 992–1016, 2022, doi: 10.2166/wst.2022.269.',
    'F. Zulya, T. D. Safitri, S. Suriyani, M. F. Z. Syah, M. R. Fajriany, M. R. Alfarizi, R. F. Nasution, L. Lisnawati, and I. Ibrahim, "Pengolahan air limbah domestik (grey water) dalam menurunkan parameter TSS, BOD, dan COD dengan metode filtrasi multimedia," Jurnal Teknologi Lingkungan UNMUL, vol. 9, no. 1, pp. 35–42, 2025, doi: 10.30872/jtlunmul.v9i1.18614. (in Indonesian)',
    'M. M. Mortula, K. P. Fattah, F. Iqbal, and Z. Khan, "Effects of adsorption and filtration processes on greywater microbiological contamination and the potential human health risk reduction," Journal of Water Reuse and Desalination, vol. 13, no. 3, pp. 329–344, 2023, doi: 10.2166/wrd.2023.029.',
    'F. Jan, N. Min-Allah, S. Saeed, S. Z. Iqbal, and R. Ahmed, "IoT-based solutions to monitor water level, leakage, and motor control for smart water tanks," Water, vol. 14, no. 3, Art. no. 309, pp. 1–36, 2022, doi: 10.3390/w14030309.',
    'A. C. Da Silva Júnior, R. Muñoz, M. D. L. Á. Quezada, A. V. Lira Neto, M. M. Hassan, and V. H. C. De Albuquerque, "Internet of Water Things: A remote raw water monitoring and control system," IEEE Access, vol. 9, pp. 35790–35800, 2021, doi: 10.1109/ACCESS.2021.3062094.',
    'M. O. Sulaiman, H. R. Mackey, M. A. Al-Ghouti, J. Saththasivam, and M. H. Abu-Dieyeh, "Perspectives of utilizing greywater in agricultural irrigation with a special reference to vegetated wall agrosystems," Water, vol. 17, no. 1, Art. no. 103, pp. 1–21, 2025, doi: 10.3390/w17010103.',
    'R. L. T. Sarmento, R. R. Hakim, and D. Hermawan, "The effect of AB Mix nutrition on growth performance of catfish (Clarias gariepinus) and lettuce (Lactuca sativa) cultivated in aquaponic systems," Indonesian Journal of Tropical Aquatic, vol. 3, no. 2, pp. 87–94, 2020, doi: 10.22219/ijota.v3i2.12923.',
    'I. Zidni, I. Iskandar, A. Rizal, Y. Andriani, and R. Ramadan, "Efektivitas sistem akuaponik dengan jenis tanaman yang berbeda terhadap kualitas air media budidaya ikan [The effectiveness of aquaponic systems with different types of plants on the water quality of fish culture media]," Jurnal Perikanan dan Kelautan, vol. 9, no. 1, pp. 81–94, 2019, doi: 10.33512/jpk.v9i1.7076.'
  ],
  eq: {
    1: 'V = 934 × 3 × 5 = 14,010 L/day',
    2: 'V = L × W × (H − d)',
    3: 'η = [(C₀ − Cₑ) / C₀] × 100%',
    4: 'R = (V_out / V_in) × 100%'
  },
  /* Tabel 1-4; kolom pertama berawalan @ = kunci terjemahan */
  tb: {
    1: [['@mosque', '15.2 ± 1.2', '28.5 ± 2.1', '8.2 ± 0.2', '65.4 ± 4.2', '1.2 × 10⁴'],
        ['Mekah', '12.8 ± 0.9', '22.0 ± 1.8', '8.0 ± 0.1', '54.1 ± 3.5', '8.5 × 10³'],
        ['Indonesia', '14.1 ± 1.1', '25.4 ± 2.0', '8.1 ± 0.2', '60.2 ± 3.9', '1.0 × 10⁴'],
        ['Gontor', '13.5 ± 1.0', '23.8 ± 1.7', '8.0 ± 0.2', '58.0 ± 3.6', '9.2 × 10³'],
        ['Suriah', '13.0 ± 0.9', '23.0 ± 1.6', '8.1 ± 0.1', '56.5 ± 3.4', '9.0 × 10³']],
    2: [['Turbidity (NTU)', '13.7 ± 1.1', '1.16 ± 0.15', '91.5 ± 2.1'],
        ['TSS (mg/L)', '24.5 ± 1.9', '2.84 ± 0.32', '88.4 ± 2.4'],
        ['COD (mg/L)', '58.8 ± 3.8', '12.8 ± 1.4', '78.2 ± 3.1'],
        ['BOD₅ (mg/L)', '35.2 ± 2.6', '8.58 ± 0.95', '75.6 ± 2.8'],
        ['Total coliform (MPN/100 mL)', '9.7 × 10³', '1.8 × 10²', '98.2 ± 1.1'],
        ['pH', '8.08 ± 0.15', '7.35 ± 0.10', '–']],
    3: [['@low', '94.2 ± 1.5', '91.0 ± 1.8', '82.5 ± 2.0'],
        ['@med', '91.5 ± 2.1', '88.4 ± 2.4', '91.2 ± 1.8'],
        ['@high', '82.1 ± 3.0', '76.5 ± 3.2', '96.8 ± 1.1']],
    4: [['Turbidity (NTU)', '1.18', '1.16', '1.72'],
        ['pH', '7.40', '7.35', '0.68'],
        ['@vol', '19,850', '20,000', '0.75']]
  },
  figs: { 1: 'assets/fig1.jpg', 2: 'assets/fig2.jpg', 3: 'assets/fig3.jpg' },
  /* angka mentah untuk dashboard */
  raw: {
    loc: ['mosque', 'Mekah', 'Indonesia', 'Gontor', 'Suriah'],
    taps: [20, 5, 15, 10, 10],
    measured: [5420, 1350, 4100, 2680, 2750],
    turb: [15.2, 12.8, 14.1, 13.5, 13.0],
    tss: [28.5, 22.0, 23.8 + 1.6, 23.8, 23.0],
    cod: [65.4, 54.1, 60.2, 58.0, 56.5],
    ph: [8.2, 8.0, 8.1, 8.0, 8.1],
    coli: [12000, 8500, 10000, 9200, 9000],
    ba: { turb: [13.7, 1.16], tss: [24.5, 2.84], cod: [58.8, 12.8], bod: [35.2, 8.58], coli: [9700, 180] },
    rem: { turb: 91.5, tss: 88.4, cod: 78.2, bod: 75.6, coli: 98.2 },
    flow: [2.0, 3.5, 5.0], fTurb: [94.2, 91.5, 82.1], fTss: [91.0, 88.4, 76.5], fRec: [82.5, 91.2, 96.8],
    iot: [['turb', 1.18, 1.16, 1.72], ['ph', 7.40, 7.35, 0.68], ['vol', 19850, 20000, 0.75]]
  }
};
/* perbaiki nilai TSS lokasi sesuai Tabel 1 */
DATA.raw.tss = [28.5, 22.0, 25.4, 23.8, 23.0];
