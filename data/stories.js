/* RuangRagam Story Engine
 * Menyediakan cerita kurasi mendalam untuk warisan budaya unggulan & UNESCO,
 * serta narasi kontekstual berbasis provinsi, domain resmi, dan jenis tradisi
 * untuk seluruh 2.727 Warisan Budaya Takbenda Indonesia.
 */

window.RUANGRAGAM_STORIES = (function () {
  const PROVINCE_CONTEXT = {
    "Aceh": "Berakar di ujung barat Nusantara yang menjadi titik temu jalur maritim Samudra Hindia, budaya Aceh memadukan adat lokal Gayo, Alas, Aneuk Jamee, dan pesisir dengan nilai keislaman yang kuat.",
    "Sumatera Utara": "Lahir dari perjumpaan dataran tinggi Danau Toba, Nias, Karo, Simalungun, Mandailing, hingga pesisir Melayu, tradisi Sumatera Utara sangat menonjolkan ikatan marga, musyawarah adat, dan musik ritmis.",
    "Sumatera Barat": "Berpusat pada filosofi Minangkabau 'Adat basandi syarak, syarak basandi Kitabullah' serta sistem kekerabatan matrilineal, budaya Sumatera Barat merangkum seni tutur, kuliner rempah, dan arsitektur yang sarat makna.",
    "Bengkulu": "Tumbuh di pesisir barat Sumatra dan lereng Bukit Barisan, warisan budaya Bengkulu merekam jejak masyarakat Rejang, Serawai, Lembak, hingga akulturasi sejarah maritim pesisir.",
    "Riau": "Berakar kuat pada peradaban Melayu pesisir dan sungai-sungai besar seperti Siak, Kampar, dan Indragiri, budaya Riau lekat dengan tradisi pantun, tunjuk ajar, dan kearifan mengelola alam sungai.",
    "Kepulauan Riau": "Sebagai gugusan pulau di jalur perdagangan Selat Malaka, Kepulauan Riau mewarisi khazanah Melayu klasik, teater bangsawan, gurindam, dan tradisi bahari lintas pulau.",
    "Jambi": "Mengalir sepanjang peradaban Sungai Batanghari hingga dataran tinggi Kerinci, budaya Jambi menyatukan warisan Melayu Tua, seloko adat, dan keahlian kerajinan tangan.",
    "Sumatera Selatan": "Mewarisi sejarah panjang peradaban Sungai Musi dan kemaharajaan maritim Sriwijaya, tradisi Sumatera Selatan dikenal lewat tenun berbenang emas, seni tutur dulmuluk, dan kuliner berbahan ikan sungai.",
    "Lampung": "Terbentuk dari dua kelompok adat besar, Saibatin dan Pepadun, budaya Lampung menjunjung tinggi prinsip Piil Pesenggiri yang menekankan kehormatan, keramahan, dan gotong royong.",
    "Kepulauan Bangka Belitung": "Tumbuh di pulau-pulau timah dan pesisir Laut Natuna, warisan Bangka Belitung memadukan budaya Melayu kepulauan, tradisi nelayan, serta akulturasi kuliner dan kerajinan tenun cual.",
    "DKI Jakarta": "Sebagai pelabuhan tua yang mempertemukan beragam suku sejak berabad lalu, budaya Betawi di Jakarta lahir dengan karakter terbuka, jenaka, dan ekspresif dalam teater rakyat, musik, serta kuliner.",
    "Jawa Barat": "Berakar di Tanah Pasundan dan pesisir Cirebon, budaya Jawa Barat menghidupkan kelembutan bunyi bambu, filosofi silih asah-asih-asuh, serta kekayaan sastra dan tari rakyat.",
    "Banten": "Berada di ujung barat Pulau Jawa, budaya Banten memadukan warisan Kesultanan Banten, seni bela diri debus dan pencak, serta keteguhan adat masyarakat Baduy menjaga keseimbangan alam.",
    "Jawa Tengah": "Mewarisi tradisi keraton, pesisir utara, hingga pedalaman pegunungan, Jawa Tengah menyimpan keragaman seni karawitan, batik pesisir dan pedalaman, upacara agraris, serta laku spiritual.",
    "DI Yogyakarta": "Menjadi pusat pelestarian kebudayaan Jawa melalui tradisi Kasultanan dan Kadipaten Pakualaman, Yogyakarta menjaga tata nilai unggah-ungguh, seni tari klasik, dan kerajinan adiluhung.",
    "Jawa Timur": "Membentang dari budaya Arek, Mataraman, Pandalungan, Osing Banyuwangi, hingga Madura, Jawa Timur dikenal dengan ekspresi budaya yang lugas, heroik, dan penuh daya hidup komunal.",
    "Kalimantan Barat": "Tumbuh di sepanjang aliran Sungai Kapuas dan pesisir barat Borneo, budaya Kalimantan Barat memperlihatkan keharmonisan tradisi Dayak, Melayu, dan komunitas lintas etnis.",
    "Kalimantan Tengah": "Berpegang pada filosofi Huma Betang yang menekankan kesetaraan dan hidup rukun di bawah satu atap, budaya Kalimantan Tengah kaya akan ritus adat, sastra lisan, dan kearifan hutan.",
    "Kalimantan Selatan": "Berpusat pada peradaban sungai masyarakat Banjar dan pegunungan Meratus, Kalimantan Selatan mewarisi pasar terapung, kain sasirangan, serta seni tutur madihin.",
    "Kalimantan Timur": "Menyimpan jejak kerajaan tertua Kutai hingga kearifan suku Dayak pedalaman dan masyarakat pesisir, Kalimantan Timur kaya akan seni ukir, tarian upacara, dan musik sape.",
    "Kalimantan Utara": "Di beranda utara Borneo, masyarakat Bulungan, Tidung, dan Dayak merawat tradisi maritim sungai, upacara panen, serta anyaman dan musik lokal lintas perbatasan.",
    "Bali": "Berlandaskan konsep Tri Hita Karana (keharmonisan dengan Tuhan, sesama manusia, dan alam), kebudayaan Bali menyatu erat dalam ritus harian, seni pertunjukan, arsitektur, dan sistem pengairan subak.",
    "Nusa Tenggara Barat": "Menyatukan tradisi masyarakat Sasak di Lombok serta Samawa dan Mbojo di Sumbawa, budaya NTB dikenal melalui tenun ikat dan songket, seni pukul gendang, serta upacara adat panen.",
    "Nusa Tenggara Timur": "Terdiri dari ratusan pulau dengan keragaman etnis Flores, Sumba, Timor, Rote, Sabu, dan Alor, NTT mewarisi tenun ikat bermotif kosmologis, musik lontar, dan arsitektur kampung adat.",
    "Sulawesi Barat": "Berakar pada budaya bahari Mandar di pesisir barat Sulawesi, warisan daerah ini lekat dengan perahu sandeq, tenun sutra sarung mandar, dan tradisi syair lisan.",
    "Sulawesi Selatan": "Menjadi rumah bagi peradaban Bugis, Makassar, Toraja, dan Mandar, Sulawesi Selatan termasyhur oleh keahlian pelayaran pinisi, naskah lontara, serta upacara adat yang megah.",
    "Sulawesi Tengah": "Terbentang dari lembah Palu, Donggala, Poso, hingga kepulauan Banggai, budaya Sulawesi Tengah mewarisi kain kulit kayu, tenun donggala, dan tradisi gotong royong lembah.",
    "Sulawesi Tenggara": "Mewarisi sejarah Kesultanan Buton, masyarakat Tolaki, Muna, dan Moronene, budaya Sulawesi Tenggara kaya akan tenun tradisional, tarian penyambutan, dan benteng budaya bahari.",
    "Sulawesi Utara": "Tumbuh dari masyarakat Minahasa, Bolaang Mongondow, hingga kepulauan Sangihe dan Talaud, budaya Sulawesi Utara menjunjung semangat Mapalus (gotong royong) dan harmoni musik kolintang.",
    "Gorontalo": "Mengusung falsafah 'Adat bersendikan syara, syara bersendikan Kitabullah', budaya Gorontalo dikenal lewat sulaman tangan karawo, tradisi lisan, dan perayaan lampu tradisional.",
    "Maluku": "Sebagai kepulauan rempah yang menghubungkan laut Banda dan Seram, budaya Maluku menghidupkan ikatan persaudaraan pela gandong, hukum adat sasi untuk menjaga laut, serta musik tifa.",
    "Maluku Utara": "Mewarisi sejarah empat kesultanan besar (Ternate, Tidore, Jailolo, Bacan), budaya Maluku Utara sarat dengan tradisi diplomasi maritim, tarian perang cakalele, dan sastra lisan.",
    "Papua Barat": "Berada di wilayah Kepala Burung hingga kepulauan Raja Ampat dan Fakfak, budaya Papua Barat merawat kearifan konservasi laut adat, seni ukir, dan nyanyian tradisi pesisir.",
    "Papua": "Dengan ratusan bahasa dan suku dari pegunungan tengah hingga pesisir dan rawa selatan, budaya Papua memancarkan kekayaan seni ukir, anyaman noken, pangan sagu, dan upacara kebersamaan.",
    "Warisan Bersama": "Tradisi ini hidup dan dirawat lintas provinsi di Indonesia, menunjukkan bahwa akar budaya Nusantara saling terhubung melampaui batas administratif modern."
  };

  const CURATED = {
    "tari saman": {
      hook: "Tanpa satu pun alat musik, puluhan penari duduk berbanjar rapat dan mengubah tepukan dada serta jentikan jari menjadi irama yang makin lama makin cepat.",
      story: "Lahir di dataran tinggi Gayo, Aceh, Tari Saman awalnya dikembangkan oleh Syekh Saman sebagai media dakwah dan silaturahmi antar-kampung. Pertunjukannya dipimpin seorang syekh yang melantunkan syair nasihat dalam Bahasa Gayo, lalu disambut gerakan serempak oleh barisan penari.",
      meaning: "Karena tidak memakai pengiring instrumen, harmoni Tari Saman bergantung penuh pada rasa kebersamaan. Jika satu penari meleset sepersekian detik, ritme barisan langsung terasa goyah. Dari situlah nilai disiplin, fokus, dan kekompakan diajarkan.",
      fact: "UNESCO menetapkan Tari Saman dalam Daftar Warisan Budaya Takbenda yang Memerlukan Perlindungan Mendesak pada 24 November 2011.",
      preserve: "Saksikan pertunjukan sanggar Gayo dengan menghormati urutan syairnya, dan pelajari arti lirik Bahasa Gayo agar tarian tidak sekadar ditiru geraknya."
    },
    "batik indonesia": {
      hook: "Setiap titik malam panas yang ditorehkan dengan canting bukan sekadar hiasan kain, melainkan doa dan penanda peristiwa hidup dari lahir sampai tutup usia.",
      story: "Teknik perintangan warna menggunakan malam (lilin lebah) ini berkembang berabad-abad di Jawa lalu menyebar dengan corak khas ke Sumatra, Kalimantan, hingga Papua. Proses batik tulis membutuhkan kesabaran tinggi: menggambar pola, mencanting, mewarnai berulang, lalu melorod malam di air mendidih.",
      meaning: "Ragam motif menyimpan pesan tersendiri. Parang melambangkan keteguhan melawan tantangan, Kawung mengingatkan pada kesederhanaan dan pengendalian diri, sementara Mega Mendung dari Cirebon mengajarkan keteduhan hati.",
      fact: "UNESCO mengakui Batik Indonesia pada 2 Oktober 2009, tanggal yang kini diperingati setiap tahun sebagai Hari Batik Nasional.",
      preserve: "Bedakan batik tulis atau batik cap dengan kain bermotif batik hasil cetak mesin, lalu dukung langsung pembatik lokal dengan menanyakan nama motif dan pembuatnya."
    },
    "wayang": {
      hook: "Di balik layar putih yang disorot lampu blencong, satu orang dalang menghidupkan puluhan karakter, suara, filsafat, dan humor sepanjang malam.",
      story: "Pertunjukan wayang (baik wayang kulit, wayang golek, maupun wayang orang) telah menjadi ruang hiburan sekaligus pendidikan moral masyarakat Nusantara sejak lebih dari seribu tahun lalu. Kisahnya sering mengadaptasi epos Mahabharata, Ramayana, hingga cerita Panji lokal yang dibumbui obrolan aktual para Punakawan.",
      meaning: "Bayangan wayang di layar melambangkan kehidupan manusia yang digerakkan oleh pilihan dan kebijaksanaan. Tokoh Semar, Gareng, Petruk, dan Bagong hadir sebagai suara rakyat kecil yang berani mengingatkan para penguasa.",
      fact: "Wayang menjadi warisan budaya Indonesia pertama yang diakui UNESCO sebagai Masterpiece of the Oral and Intangible Heritage of Humanity pada tahun 2003.",
      preserve: "Luangkan waktu menonton lakon wayang langsung atau siaran dalang muda, dan kenali karakter tokoh selain adegan perang agar pesan filosofisnya tertangkap."
    },
    "angklung": {
      hook: "Satu buah angklung hanya mampu membunyikan satu nada. Untuk memainkan sebuah lagu, setiap orang harus saling menunggu giliran dan bekerja sama.",
      story: "Alat musik bambu dari Jawa Barat ini dibuat dari bambu hitam (awi wulung) atau bambu putih pilihan yang dipotong dan diraut presisi agar menghasilkan nada yang tepat. Dahulu dimainkan dalam upacara panen padi untuk menghormati Dewi Sri, lalu dikembangkan Daeng Soetigna pada 1938 dengan tangga nada diatonis sehingga mampu memainkan repertoar musik dunia.",
      meaning: "Angklung adalah pelajaran kerja tim yang paling nyata: nada milikmu baru terdengar indah ketika kamu tahu kapan harus berbunyi dan kapan harus memberi ruang bagi orang lain.",
      fact: "UNESCO menetapkan Angklung Indonesia sebagai Warisan Budaya Takbenda Kemanusiaan pada 16 November 2010.",
      preserve: "Ikuti lokakarya permainan angklung berkelompok atau kunjungi sentra perajin bambu di Jawa Barat untuk memahami proses penalaan nada tradisional."
    },
    "noken": {
      hook: "Disandang dari kepala, bukan di bahu, tas rajut dari serat kulit kayu Papua ini dipakai membawa hasil kebun, kayu bakar, hingga menggendong bayi.",
      story: "Noken dibuat oleh para mama Papua dari serat kulit pohon seperti manduam, nawa, atau anggrek hutan yang dipilin menjadi benang lalu dirajut dengan tangan. Setiap wilayah adat di Papua memiliki pola rajutan, ukuran, dan fungsi sosial noken yang berbeda.",
      meaning: "Bagi masyarakat Papua, noken melambangkan kesuburan, kehidupan yang baik, dan perdamaian. Kemampuan merajut noken sering menjadi penanda kedewasaan seorang perempuan, dan noken juga dipakai dalam upacara perdamaian adat.",
      fact: "UNESCO memasukkan Noken ke daftar Warisan Budaya Takbenda pada 4 Desember 2012, dan sistem pemilihan umum di beberapa wilayah pegunungan Papua bahkan mengenal sistem musyawarah noken.",
      preserve: "Beli noken langsung dari mama-mama perajin Papua yang menggunakan serat alami, bukan tiruan benang sintetis pabrikan, serta hargai nilai waktu pembuatannya."
    },
    "pinisi": {
      hook: "Para perajin kapal di Sulawesi Selatan membangun kapal layar kayu raksasa yang sanggup mengarungi samudra tanpa gambar teknik di atas kertas.",
      story: "Keahlian membuat kapal Pinisi diwariskan secara turun-temurun oleh masyarakat Konjo, Bugis, dan Makassar, terutama di kawasan Ara, Tanah Beru, dan Lemo-Lemo di Bulukumba. Pembangunannya bukan hanya kerja pertukangan, melainkan rangkaian ritus adat mulai dari memilih hari baik menebang kayu hingga upacara peluncuran kapal ke laut.",
      meaning: "Dua tiang utama dan tujuh layar pada Pinisi sering dimaknai sebagai simbol keteguhan iman serta keberanian nenek moyang Nusantara menaklukkan tujuh samudra dengan kerja sama awak kapal.",
      fact: "Seni Pembuatan Kapal Pinisi di Sulawesi Selatan resmi masuk daftar Warisan Budaya Takbenda UNESCO pada 7 Desember 2017.",
      preserve: "Kenali sejarah maritim Nusantara dan dukung wisata edukasi galangan kapal tradisional di Bulukumba agar generasi muda tetap melihat profesi panrita lopi sebagai kebanggaan."
    },
    "pencak silat": {
      hook: "Lebih dari sekadar jurus bela diri, pencak silat menyatukan olah tubuh, irama musik tradisi, tata krama, dan pengendalian emosi.",
      story: "Berkembang di berbagai penjuru Indonesia dengan ratusan aliran seperti Cimande, Silek Minangkabau, Betawi, hingga Merpati Putih, pencak silat lahir dari kebutuhan menjaga diri sekaligus membina karakter pemuda di surau dan padepokan.",
      meaning: "Gerakan awal yang disebut langkah dan salam hormat mengingatkan pesilat bahwa kekuatan fisik selalu berada di bawah kendali etika, keberanian membela yang lemah, dan kerendahan hati.",
      fact: "UNESCO menetapkan Tradisi Pencak Silat Indonesia sebagai Warisan Budaya Takbenda Kemanusiaan pada 12 Desember 2019.",
      preserve: "Dukung perguruan silat lokal di sekolah maupun lingkungan tempat tinggal, dan pelajari filosofi di balik jurus, bukan hanya sisi pertandingannya."
    },
    "gamelan jawa gaya surakarta dan yogyakarta": {
      hook: "Dentingan perunggu yang ditabuh serempak dalam gamelan tidak mengenal satu instrumen yang mendominasi; semuanya saling mengisi ruang bunyi.",
      story: "Ansambel gamelan terdiri dari bonang, saron, demung, gender, kenong, kendang, hingga gong besar yang ditempa oleh para empu pandai perunggu. Di Yogyakarta dan Surakarta, gamelan mengiringi upacara keraton, pertunjukan wayang, tari klasik, dan hajatan warga.",
      meaning: "Struktur musik gamelan yang melingkar dan saling menyahut mencerminkan etika hidup bermasyarakat di Jawa: selaras, tidak terburu-buru, dan menjaga keseimbangan bersama.",
      fact: "Gamelan Indonesia resmi ditetapkan sebagai Warisan Budaya Takbenda Kemanusiaan UNESCO pada 15 Desember 2021.",
      preserve: "Cobalah menghadiri latihan karawitan terbuka di balai budaya atau museum untuk merasakan langsung sensasi menabuh instrumen perunggu bersama kelompok."
    },
    "reog ponorogo": {
      hook: "Topeng kepala singa berhiaskan ribuan bulu merak seberat puluhan kilogram ini diangkat penari hanya dengan kekuatan gigitan rahang.",
      story: "Berasal dari Ponorogo, Jawa Timur, pertunjukan Reog memadukan tarian Dadak Merak, Bujang Ganong yang lincah dan jenaka, Jathil berkuda lumping, serta Warok yang berwibawa. Kisahnya berakar pada legenda Kerajaan Bantarangin dan keberanian rakyat menyampaikan kritik sosial lewat seni.",
      meaning: "Singa melambangkan kekuatan dan keberanian, sementara merak di atas kepalanya melambangkan kelembutan dan kebijaksanaan. Keduanya harus seimbang agar kekuatan tidak berubah menjadi kesewenang-wenangan.",
      fact: "Seni Pertunjukan Reog Ponorogo resmi diakui UNESCO dalam daftar Warisan Budaya Takbenda pada Desember 2024.",
      preserve: "Tonton pertunjukan Reog di panggung komunitas atau Festival Nasional Reog Ponorogo dan dukung perajin topeng serta kostum lokal."
    },
    "tari kecak": {
      hook: "Puluhan laki-laki duduk melingkar di bawah langit senja, meneriakkan 'cak-cak-cak' bersahut-sahutan hingga tercipta orkestra suara manusia yang menggetarkan.",
      story: "Tari Kecak di Bali berakar dari ritual sakral Sanghyang untuk menolak bala, lalu pada era 1930-an dikembangkan oleh seniman Bali I Wayan Limbak bersama pelukis Walter Spies menjadi drama tari epik yang menuturkan kisah Ramayana, dari penculikan Sinta hingga perjuangan Hanoman.",
      meaning: "Lingkaran penari yang saling mengunci suara menggambarkan solidaritas komunitas banjar di Bali: setiap individu punya peran penting dalam menjaga keseimbangan semesta.",
      fact: "Berbeda dari kebanyakan tari Bali yang diiringi gamelan gong kebyar, seluruh irama Tari Kecak dihasilkan murni dari paduan vokal manusia.",
      preserve: "Hormati tata tertib pura saat menonton pertunjukan Kecak di Bali dan pelajari alur cerita Ramayana sebelumnya agar setiap adegan terasa lebih hidup."
    },
    "rumah gadang": {
      hook: "Atapnya menjulang melengkung menyerupai tanduk kerbau, dan seluruh struktur kayunya disambung pasak tanpa paku besi agar lentur saat gempa mengguncang.",
      story: "Rumah Gadang adalah rumah adat keluarga besar masyarakat Minangkabau di Sumatera Barat. Bangunan panggung ini dimiliki dan diwariskan melalui garis ibu (matrilineal), dengan jumlah ruang (lanjar) yang disesuaikan dengan jumlah perempuan berkeluarga di dalamnya.",
      meaning: "Bentuk atap gonjong mengingatkan pada kisah kemenangan adu kerbau (Manang Kabau), sekaligus melambangkan harapan yang menjulang ke atas. Setiap ukiran dindingnya memuat pepatah alam takambang jadi guru.",
      fact: "Tiang-tiang Rumah Gadang tidak ditanam ke tanah, melainkan diletakkan di atas batu datar (sandi) sehingga struktur bangunan dapat bergeser mengikuti getaran gempa tanpa patah.",
      preserve: "Pelajari prinsip arsitektur tahan gempa tradisional Nusantara dan kunjungi kampung adat seperti Nagari Saribu Rumah Gadang dengan sikap menghargai penghuni."
    },
    "rendang": {
      hook: "Di Minangkabau, rendang sebenarnya bukan nama hidangan daging semata, melainkan teknik memasak lambat berjam-jam hingga santan berubah menjadi bumbu pekat yang tahan berminggu-minggu.",
      story: "Tradisi merandang lahir dari kebutuhan masyarakat perantau Minangkabau akan bekal perjalanan jauh yang awet dan bergizi. Daging dimasak bersama santan kelapa tua dan racikan lengkuas, serai, cabai, kunyit, serta daun-daun aromatik hingga melewati fase gulai, kalio, dan akhirnya rendang.",
      meaning: "Empat bahan utama rendang melambangkan empat unsur masyarakat Minangkabau: daging sebagai ninik mamak, santan sebagai kaum cendekia, cabai sebagai alim ulama yang tegas, dan bumbu rempah sebagai seluruh masyarakat.",
      fact: "Karena kadar airnya habis menguap dan rempahnya bersifat pengawet alami, rendang asli yang dimasak kering dapat bertahan berminggu-minggu di suhu ruang.",
      preserve: "Kenali beragam jenis rendang selain rendang daging sapi (seperti rendang lokan, pakis, atau telur) dan hargai proses memasak sabar di balik cita rasanya."
    },
    "sasando": {
      hook: "Sepintas tampak seperti kipas daun lontar raksasa, namun di dalamnya terbentang puluhan dawai yang suaranya bening menyerupai perpaduan harpa dan gitar.",
      story: "Sasando berasal dari Pulau Rote, Nusa Tenggara Timur. Bagian utamanya berupa tabung bambu tempat dawai direntangkan, dikelilingi resonator dari daun lontar (haik) yang dilipat melengkung. Dahulu dimainkan untuk mengiringi syair, tarian, dan pertemuan adat.",
      meaning: "Pohon lontar adalah penopang hidup masyarakat Rote, mulai dari nira, atap rumah, hingga alat musik. Sasando membuktikan bahwa kreativitas lokal mampu mengubah tumbuhan sederhana menjadi instrumen berkelas dunia.",
      fact: "Nama Sasando berasal dari kata Bahasa Rote 'sasandu' yang berarti alat yang bergetar atau berbunyi.",
      preserve: "Dengarkan rekaman musisi Sasando tradisional maupun modern dan dukung perajin instrumen di Pulau Rote serta Kupang."
    },
    "papeda": {
      hook: "Tekstur bening dan kenyal dari tepung sagu ini tidak dikunyah seperti nasi, melainkan digulung dengan sumpit kayu lalu diseruput hangat bersama kuah ikan kuning.",
      story: "Papeda adalah pangan pokok tradisional masyarakat di Papua dan Maluku yang mengolah pati dari batang pohon sagu liar maupun budidaya. Proses menokok sagu biasanya dilakukan bergotong royong oleh keluarga di dusun sagu.",
      meaning: "Sagu mengajarkan kemandirian pangan yang selaras dengan hutan rawa tropis. Tanpa perlu membuka lahan secara besar-besaran, satu rumpun sagu dapat memberi makan keluarga lintas generasi.",
      fact: "Papeda kaya serat dan rendah indeks glikemik, serta biasa dipadukan dengan ikan kuah kuning berbumbu kunyit, serai, dan daun kemangi.",
      preserve: "Cicipi kuliner berbahan pangan lokal Nusantara dan dukung pelestarian ekosistem hutan sagu di Indonesia timur."
    },
    "sasirangan": {
      hook: "Sebelum dicelup ke dalam warna, kain putih dijelujur dengan benang lalu ditarik kencang hingga berkerut, menciptakan garis motif yang tidak pernah kembar persis.",
      story: "Kain tradisional masyarakat Banjar di Kalimantan Selatan ini konon bermula pada abad ke-12 sampai ke-14 sebagai kain khusus untuk upacara penyembuhan (pamintaan) yang dibuat berdasarkan pesanan tertentu. Kini sasirangan berkembang menjadi busana kebanggaan warga Kalimantan Selatan.",
      meaning: "Nama sasirangan berasal dari kata 'sirang' yang berarti menjelujur. Setiap motifnya, seperti Gigi Haruan, Ombak Sinapur Karang, atau Kulat Karikit, lahir dari pengamatan tajam terhadap alam sungai Kalimantan.",
      fact: "Perajin sasirangan modern kini kembali mengembangkan pewarna alami dari kulit kayu ulin, kunyit, daun rambutan, dan buah mengkudu.",
      preserve: "Pilih kain sasirangan buatan tangan dengan jahitan jelujur asli daripada kain cetak pabrikan, dan pelajari arti motif yang kamu kenakan."
    },
    "ma'nene": {
      hook: "Bagi masyarakat Toraja, kepergian fisik tidak memutus ikatan keluarga; setiap beberapa tahun, jasad leluhur dibersihkan dan digantikan pakaian barunya dengan penuh hormat.",
      story: "Ma'nene adalah tradisi adat masyarakat Toraja di Sulawesi Selatan, khususnya di wilayah Baruppu dan sekitarnya, yang biasanya digelar seusai masa panen. Keluarga besar berkumpul membuka peti batu (patane), membersihkan jasad leluhur yang telah diawetkan secara tradisional, lalu mempererat silaturahmi antar-generasi.",
      meaning: "Tradisi ini bukan tentang ketakutan pada kematian, melainkan ungkapan kasih sayang dan penghormatan bahwa generasi hari ini berdiri di atas perjuangan para leluhur.",
      fact: "Upacara Ma'nene tidak digelar setiap tahun secara seragam; waktunya ditentukan lewat musyawarah adat dan kesiapan keluarga besar.",
      preserve: "Bila berkesempatan mengunjungi Toraja, pelajari etika adat terlebih dahulu, minta izin keluarga sebelum memotret, dan tempatkan tradisi ini dalam konteks penghormatan budaya."
    },
    "pempek": {
      hook: "Perpaduan ikan sungai giling dan tepung sagu yang disajikan bersama kuah cuko asam-manis-pedas ini telah menemani denyut kehidupan warga Palembang selama ratusan tahun.",
      story: "Pempek (dahulu disebut kelesan) tumbuh di tepian Sungai Musi, Sumatera Selatan, memanfaatkan melimpahnya ikan belida, gabus, atau tenggiri. Nama 'pempek' diyakini lahir dari sapaan akrab 'apek' kepada pedagang keliling yang menjajakannya di masa lampau.",
      meaning: "Beragam bentuk pempek seperti kapal selam, lenjer, adaan, hingga kulit menunjukkan kreativitas dapur rakyat yang memanfaatkan seluruh bagian bahan pangan tanpa menyisakan limbah.",
      fact: "Cuko Palembang yang autentik dimasak dari gula aren batok (gula batok Linggau), asam jawa, bawang putih, dan cabai rawit hijau tanpa cuka sintetis.",
      preserve: "Kenali perbedaan cita rasa pempek tradisional Palembang dan hargai keahlian pengolahan ikan serta racikan cuko turun-temurun."
    },
    "subak": {
      hook: "Air pegunungan Bali dibagi secara adil ke ribuan petak sawah terasering bukan lewat aturan birokrasi kaku, melainkan lewat musyawarah petani yang berpusat di pura air.",
      story: "Sistem pengairan tradisional Subak telah berjalan di Bali sejak abad ke-9. Para petani yang menerima aliran dari sumber air yang sama membentuk organisasi otonom yang mengatur jadwal tanam serempak, pembagian debit air, serta pengendalian hama secara alami.",
      meaning: "Subak menerjemahkan falsafah Tri Hita Karana secara praktis: menjaga kesuburan tanah, berbagi air tanpa saling merugikan, dan bersyukur atas hasil panen.",
      fact: "Lanskap Budaya Provinsi Bali dengan sistem Subak ditetapkan sebagai Situs Warisan Dunia UNESCO pada tahun 2012.",
      preserve: "Dukung hasil pertanian beras lokal Bali dan pahami bahwa sawah terasering bukan sekadar latar foto wisata, melainkan sistem ekologi hidup."
    },
    "kolintang": {
      hook: "Bilah-bilah kayu ringan lokal dari Minahasa disusun sejajar di atas kotak resonator, menghasilkan bunyi perkusi bernada hangat yang mampu membawakan melodi lembut hingga riang.",
      story: "Musik Kolintang berkembang di Sulawesi Utara, menggunakan kayu khusus seperti kayu telur, cempaka, atau waru yang dikeringkan berbulan-bulan agar resonansinya jernih. Nama 'kolintang' sering dikaitkan dengan bunyi 'tong-ting-tang' yang terdengar saat dimainkan.",
      meaning: "Satu grup kolintang terdiri dari instrumen melodi, pengiring, hingga bas yang dimainkan beramai-ramai, mencerminkan semangat gotong royong Mapalus masyarakat Minahasa.",
      fact: "Pada Desember 2024, Kolintang resmi masuk daftar Warisan Budaya Takbenda UNESCO bersama tradisi Balafon dari Afrika Barat sebagai nominasi bersama.",
      preserve: "Dengarkan penampilan ensambel kolintang di daerahmu dan kenalkan alat musik kayu Nusantara ini kepada pelajar."
    },
    "kebaya": {
      hook: "Potongan busana berbelah depan yang lembut namun anggun ini telah melintasi zaman, dari keseharian di pasar tradisional hingga perayaan kenegaraan.",
      story: "Kebaya tumbuh di berbagai wilayah Indonesia dengan variasi bentuk seperti kebaya encim, kebaya kutubaru, kebaya kartini, hingga kebaya labuh. Setiap daerah menyesuaikan bahan, bordir, dan padanan kain wastranya dengan iklim serta adat setempat.",
      meaning: "Siluet kebaya melambangkan keluwesan, keanggunan, dan ketangguhan perempuan Nusantara dalam menjaga jati diri di tengah perubahan zaman.",
      fact: "Pada Desember 2024, Kebaya resmi ditetapkan sebagai Warisan Budaya Takbenda UNESCO melalui nominasi bersama Indonesia, Brunei Darussalam, Malaysia, Singapura, dan Thailand.",
      preserve: "Kenakan kebaya dalam aktivitas sehari-hari maupun acara resmi dengan memadukannya bersama wastra tenun atau batik buatan perajin lokal."
    },
    "jamu": {
      hook: "Sebelum obat modern hadir di apotek, dapur-dapur Nusantara sudah meracik kunyit, jahe, temulawak, dan beras kencur sebagai penjaga kebugaran sehari-hari.",
      story: "Budaya sehat jamu terekam sejak relief Candi Borobudur dan naskah kuno Serat Centhini. Pengetahuan meracik rimpang, daun, dan rempah ini diwariskan dari ibu ke anak serta dijajakan secara akrab oleh para penjual jamu gendong.",
      meaning: "Jamu bukan sekadar minuman ketika sakit, melainkan kebiasaan merawat keseimbangan tubuh secara preventif dengan memanfaatkan kekayaan hayati tropis Indonesia.",
      fact: "Budaya Sehat Jamu Indonesia resmi ditetapkan UNESCO sebagai Warisan Budaya Takbenda Kemanusiaan pada 6 Desember 2023.",
      preserve: "Dukung peracik jamu tradisional di sekitarmu dan pelajari manfaat rimpang Nusantara agar pengetahuan herbal lokal tidak terputus."
    },
    "rencong": {
      hook: "Bilahnya melengkung ramping dengan gagang bersudut khas; di Aceh, rencong bukan sekadar senjata, melainkan lambang kehormatan dan keteguhan prinsip.",
      story: "Rencong telah dikenal sejak masa Kesultanan Aceh Darussalam. Para pandai besi tradisional menempanya dengan ketelitian tinggi, memadukan besi pilihan dengan sarung kayu atau gading berukir halus.",
      meaning: "Bentuk gagang dan bilah rencong kerap dimaknai oleh masyarakat Aceh sebagai simbol kaligrafi Bismillah, mengingatkan bahwa keberanian harus selalu berpijak pada niat baik.",
      fact: "Rencong tercatat sebagai salah satu karya budaya paling awal yang ditetapkan sebagai WBTbI pada tahun 2013 dengan nomor registrasi 201300001.",
      preserve: "Pahami rencong sebagai bagian dari sejarah seni tempa logam dan kelengkapan busana adat Aceh, bukan sebagai benda kekerasan."
    },
    "sekaten": {
      hook: "Setiap bulan Maulud, dua perangkat gamelan pusaka Keraton ditabuh di halaman Masjid Gedhe, mengundang warga berkumpul dalam suasana syukur dan kebersamaan.",
      story: "Sekaten adalah rangkaian tradisi peringatan kelahiran Nabi Muhammad SAW yang diselenggarakan di Yogyakarta dan Surakarta sejak era Kesultanan Demak dan Mataram. Puncaknya ditandai dengan kirab Gunungan hasil bumi yang diperebutkan warga sebagai lambang berkah.",
      meaning: "Sekaten memperlihatkan bagaimana dakwah dan kebudayaan lokal berdialog secara damai, menjadikan seni gamelan sebagai jembatan silaturahmi bagi semua lapisan warga.",
      fact: "Kata Sekaten sering dikaitkan dengan 'syahadatain' (dua kalimat syahadat), sementara rangkaian acaranya berlangsung selama sepekan penuh menjelang 12 Rabiulawal.",
      preserve: "Hadiri perayaan Sekaten dengan menjaga ketertiban dan kebersihan area cagar budaya, serta pelajari makna simbolis di balik Gunungan."
    },
    "mak yong": {
      hook: "Teater tutur yang memadukan tarian, nyanyian, komedi, dan musik rebab ini telah menghibur warga pesisir Kepulauan Riau dan Sumatra selama berabad-abad.",
      story: "Mak Yong adalah seni teater tradisional Melayu yang berkembang kuat di Kepulauan Riau (seperti Bintan dan Batam) serta beberapa wilayah Melayu pesisir. Pertunjukan dibuka dengan ritual penghormatan panggung, lalu mengalir dalam kisah kerajaan dan nasihat kehidupan.",
      meaning: "Melalui dialog yang cair dan iringan musik tradisional, Mak Yong menjaga kelestarian bahasa Melayu klasik sekaligus menguatkan ikatan sosial antar-warga pulau.",
      fact: "Mak Yong merupakan salah satu warisan seni pertunjukan Melayu tertua yang terus dilestarikan sanggar-sanggar muda di Kepulauan Riau.",
      preserve: "Saksikan pementasan sanggar Mak Yong dan dukung dokumentasi naskah serta musik rebab agar generasi muda tertarik mempelajarinya."
    }
  };

  const SUBCAT_ANGLES = {
    "Tari": {
      hook: (name, prov) => `Gerak tubuh dalam ${name} dari ${prov} bukan sekadar hiburan panggung, melainkan bahasa bersama yang merekam kisah, doa, dan kekompakan warganya.`,
      story: (name, prov, year) => `${name} tumbuh di tengah masyarakat ${prov} dan diwariskan melalui latihan sanggar, perayaan kampung, serta upacara adat. Pada tahun ${year}, pemerintah Indonesia menetapkannya sebagai Warisan Budaya Takbenda Indonesia agar jejak gerak, iringan, dan tata busananya terus terlindungi.`,
      meaning: (name) => `Setiap pola lantai, tempo gerakan, dan ekspresi dalam ${name} mengajarkan keselarasan antara penari, pemusik, dan penonton. Menariknya, tarian daerah selalu membawa konteks kapan ia boleh ditarikan: ada yang sakral, ada pula yang terbuka untuk menyambut tamu.`,
      preserve: (name, prov) => `Kenali nama gerakan dasar dan musik pengiring ${name}, lalu dukung sanggar tari lokal di ${prov} saat mereka tampil di ruang publik maupun panggung edukasi.`
    },
    "Kuliner": {
      hook: (name, prov) => `Satu porsi ${name} menyimpan peta rasa ${prov}: dari bahan lokal yang tumbuh di tanah dan perairannya hingga teknik memasak yang diwariskan di dapur keluarga.`,
      story: (name, prov, year) => `Sebagai bagian dari khazanah pangan tradisional ${prov}, ${name} lahir dari kreativitas masyarakat mengolah bahan setempat dan rempah Nusantara. Penetapannya sebagai Warisan Budaya Takbenda Indonesia pada ${year} menegaskan bahwa resep tradisional adalah pengetahuan budaya yang berharga.`,
      meaning: (name) => `Kuliner daerah seperti ${name} hampir selalu hadir saat keluarga berkumpul, kenduri, atau menyambut tamu. Cara meracik bumbu dan menyajikannya merekam sejarah perdagangan rempah serta kebiasaan makan bersama.`,
      preserve: (name, prov) => `Cicipi ${name} dari pelaku kuliner lokal ${prov}, tanyakan kisah bahan utamanya, dan ikut perkenalkan resep autentiknya tanpa menghilangkan ciri khas daerah.`
    },
    "Wastra & Busana": {
      hook: (name, prov) => `Di balik sehelai ${name} dari ${prov}, tersembunyi ketekunan tangan perajin, pilihan warna alam, dan motif yang berbicara tentang jati diri pemakainya.`,
      story: (name, prov, year) => `${name} merupakan warisan tekstil dan busana tradisional masyarakat ${prov} yang dikerjakan melalui proses telaten dari generasi ke generasi. Pada ${year}, ${name} resmi dicatat dan ditetapkan sebagai Warisan Budaya Takbenda Indonesia.`,
      meaning: (name) => `Dalam tradisi Nusantara, kain dan busana adat seperti ${name} bukan sekadar penutup tubuh. Motif dan cara pemakaiannya sering menandai status sosial, peristiwa daur hidup, serta penghormatan dalam upacara adat.`,
      preserve: (name, prov) => `Hargai karya perajin ${name} di ${prov} dengan memilih produk buatan tangan asli, mencantumkan asal daerahnya saat dipakai, dan merawat kain sesuai petunjuk tradisional.`
    },
    "Musik": {
      hook: (name, prov) => `Bunyi yang lahir dari ${name} membawa suasana khas ${prov}, mengingatkan kita bahwa setiap daerah di Indonesia punya warna nada dan cara bermusiknya sendiri.`,
      story: (name, prov, year) => `Berkembang di tengah komunitas ${prov}, ${name} dimainkan untuk mengiringi upacara adat, pertunjukan rakyat, maupun pertemuan warga. Pemerintah menetapkannya sebagai Warisan Budaya Takbenda Indonesia pada tahun ${year}.`,
      meaning: (name) => `Permainan musik tradisional seperti ${name} mengutamakan kepekaan mendengarkan satu sama lain. Bahan pembuatannya biasanya memanfaatkan kekayaan alam setempat, mulai dari bambu, kayu, kulit, hingga logam.`,
      preserve: (name, prov) => `Dengarkan karya pemusik tradisional ${prov}, kunjungi perajin alat musiknya, dan kenalkan warna suara ${name} di lingkungan belajar.`
    },
    "Arsitektur": {
      hook: (name, prov) => `${name} memperlihatkan kecerdasan arsitektur leluhur di ${prov} dalam membaca arah angin, iklim tropis, dan kebutuhan hidup bersama.`,
      story: (name, prov, year) => `Sebagai wujud pengetahuan tata ruang dan bangunan tradisional di ${prov}, ${name} dirancang dengan material alam lokal serta struktur yang ramah lingkungan. Pada ${year}, karya budaya ini resmi ditetapkan sebagai Warisan Budaya Takbenda Indonesia.`,
      meaning: (name) => `Pembagian ruang, bentuk atap, hingga ornamen pada ${name} selalu berkaitan erat dengan struktur keluarga, adat musyawarah, dan penghormatan terhadap alam sekitar.`,
      preserve: (name, prov) => `Pelajari logika konstruksi tradisional ${name} di ${prov} dan dukung upaya perawatan bangunan adat bersama komunitas setempat.`
    },
    "Teater & Tutur": {
      hook: (name, prov) => `Sebelum layar kaca hadir di ruang tamu, ${name} menjadi panggung tempat warga ${prov} tertawa, merenung, dan belajar nilai hidup lewat cerita.`,
      story: (name, prov, year) => `${name} memadukan kepiawaian bercerita, dialog jenaka, dan iringan musik khas ${prov}. Ditetapkan sebagai Warisan Budaya Takbenda Indonesia pada tahun ${year}, seni ini menjadi arsip hidup bahasa daerah dan sejarah lokal.`,
      meaning: (name) => `Lewat tokoh dan alur kisahnya, ${name} menyampaikan kritik sosial secara santun sekaligus merawat ingatan kolektif masyarakat lintas generasi.`,
      preserve: (name, prov) => `Tonton pementasan ${name} dari kelompok seni ${prov}, ajak teman mengenal ceritanya, dan dukung regenerasi penutur muda.`
    },
    "Silat & Permainan": {
      hook: (name, prov) => `Ketangkasan, sportivitas, dan tawa kebersamaan bertemu dalam ${name}, tradisi gerak yang telah lama hidup di tengah masyarakat ${prov}.`,
      story: (name, prov, year) => `Diwariskan di halaman kampung dan gelanggang adat ${prov}, ${name} melatih kelincahan fisik sekaligus kedekatan sosial antar-warga. Pada ${year}, pemerintah Indonesia menetapkannya sebagai Warisan Budaya Takbenda Indonesia.`,
      meaning: (name) => `Lebih dari sekadar menang atau kalah, ${name} menanamkan etika menghormati lawan, menjaga kejujuran aturan main, dan menguatkan solidaritas komunitas.`,
      preserve: (name, prov) => `Hidupkan kembali ${name} dalam kegiatan sekolah, festival rakyat, atau pertemuan komunitas di ${prov} dan daerah lain.`
    },
    "Bahasa & Sastra": {
      hook: (name, prov) => `Kata-kata dalam ${name} menyimpan cara pandang, humor, dan kebijaksanaan masyarakat ${prov} yang tidak selalu tergantikan oleh bahasa lain.`,
      story: (name, prov, year) => `Tumbuh melalui tradisi tutur, syair, maupun naskah lama di ${prov}, ${name} menjadi wadah penyampaian nasihat, sejarah asal-usul, dan estetika berbahasa. Pada ${year}, ${name} resmi ditetapkan sebagai Warisan Budaya Takbenda Indonesia.`,
      meaning: (name) => `Ketika satu tradisi lisan atau sastra seperti ${name} terus dituturkan, kearifan lokal tentang etika, alam, dan persaudaraan ikut terjaga tetap hidup.`,
      preserve: (name, prov) => `Catat, rekam dengan izin penutur, dan biasakan mengenal kosakata serta ungkapan ${name} bersama generasi muda ${prov}.`
    },
    "Kearifan Alam": {
      hook: (name, prov) => `Jauh sebelum istilah keberlanjutan populer, masyarakat ${prov} telah merawat keseimbangan alam lewat ${name}.`,
      story: (name, prov, year) => `${name} lahir dari pengamatan panjang warga ${prov} terhadap musim, tanah, hutan, laut, atau khasiat tanaman lokal. Penetapannya sebagai Warisan Budaya Takbenda Indonesia pada tahun ${year} mengakui nilai ilmiah dan ekologis dari pengetahuan tradisional ini.`,
      meaning: (name) => `Prinsip utama di balik ${name} adalah mengambil secukupnya dan memberi waktu bagi alam untuk pulih, sehingga generasi mendatang tetap bisa hidup sejahtera.`,
      preserve: (name, prov) => `Pelajari prinsip ekologi lokal dalam ${name} di ${prov} dan terapkan semangat hidup selaras alam dalam keseharian.`
    },
    "Upacara & Adat": {
      hook: (name, prov) => `Melalui ${name}, warga ${prov} merayakan momen penting kehidupan dengan mengikat kembali tali persaudaraan dan rasa syukur.`,
      story: (name, prov, year) => `${name} merupakan adat istiadat, ritus, atau perayaan yang dijalani masyarakat ${prov} sesuai tata cara turun-temurun. Pada tahun ${year}, pemerintah Indonesia menetapkannya sebagai Warisan Budaya Takbenda Indonesia.`,
      meaning: (name) => `Setiap tahapan dalam ${name} mengajak komunitas berhenti sejenak dari rutinitas, bergotong royong menyiapkan perlengkapan adat, dan menghormati nilai kebersamaan.`,
      preserve: (name, prov) => `Saat menyaksikan ${name} di ${prov}, utamakan sikap hormat pada aturan adat setempat, tanyakan makna setiap prosesi, dan ikuti batasan dokumentasi komunitas.`
    },
    "Kerajinan": {
      hook: (name, prov) => `Ketelitian tangan perajin ${prov} terlihat jelas dalam ${name}, karya fungsional sekaligus bernilai seni yang lahir dari bahan alami sekitar.`,
      story: (name, prov, year) => `Keahlian membuat ${name} diwariskan dari bengkel kerja dan ruang keluarga masyarakat ${prov}. Penetapannya sebagai Warisan Budaya Takbenda Indonesia pada ${year} mendorong pelestarian teknik pengerjaan dan regenerasi perajin.`,
      meaning: (name) => `Setiap detail bentuk pada ${name} bukan kebetulan; ia dirancang mengikuti kebutuhan sehari-hari warga sekaligus menampilkan estetika khas daerah.`,
      preserve: (name, prov) => `Dukung perajin ${name} di ${prov} dengan membeli karya autentik secara adil dan membagikan kisah proses pembuatannya.`
    }
  };

  function getStory(item) {
    const key = item.name.toLowerCase().trim();
    const curated = CURATED[key];
    const provCtx = PROVINCE_CONTEXT[item.province] || PROVINCE_CONTEXT["Warisan Bersama"];

    if (curated) {
      return {
        isCurated: true,
        readTime: "2 menit baca",
        hook: curated.hook,
        story: curated.story,
        provinceContext: provCtx,
        meaning: curated.meaning,
        fact: curated.fact,
        preserve: curated.preserve
      };
    }

    const angle = SUBCAT_ANGLES[item.subcat] || SUBCAT_ANGLES["Upacara & Adat"];
    const regNote = item.reg
      ? `Tercatat dengan nomor registrasi resmi ${item.reg} pada penetapan tahun ${item.year} di domain ${item.domain}.`
      : `Masuk dalam penetapan resmi Warisan Budaya Takbenda Indonesia tahun ${item.year} pada domain ${item.domain}.`;

    return {
      isCurated: false,
      readTime: "1 menit baca",
      hook: angle.hook(item.name, item.province),
      story: angle.story(item.name, item.province, item.year),
      provinceContext: provCtx,
      meaning: angle.meaning(item.name),
      fact: regNote,
      preserve: angle.preserve(item.name, item.province)
    };
  }

  function getExcerpt(item) {
    const s = getStory(item);
    return s.hook;
  }

  return { getStory, getExcerpt, PROVINCE_CONTEXT };
})();
