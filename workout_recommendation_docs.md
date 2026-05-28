# Dokumentasi Fitur Rekomendasi Latihan (Forward Chaining)

Dokumen ini menjelaskan arsitektur dan alur kerja sistem rekomendasi program latihan otomatis menggunakan metode *Forward Chaining*.

## 1. Flowchart (Alur Global)
Flowchart ini menunjukkan proses dari awal member mengisi profil hingga jadwal latihan terbentuk.

```mermaid
flowchart TD
    A[Member Isi Profil Fitness] --> B{Punya Jadwal Aktif?}
    B -- Ya --> C[Batalkan Jadwal Lama]
    B -- Tidak --> D[Proses Data Input]
    C --> D
    D --> E[Engine Forward Chaining]
    E --> F{Cek Rule yang Cocok}
    F -- Tidak Ada --> G[Tampilkan Pesan Error]
    F -- Ada --> H[Pilih Program / Rule]
    H --> I[Generator Jadwal]
    I --> J[Simpan ke Database]
    J --> K[Tampilkan Jadwal di Dashboard]
```

---

## 2. Activity Diagram (Logika Internal)
Diagram ini merinci langkah-langkah di dalam sistem (Backend) saat menentukan jenis latihan.

```mermaid
graph TD
    Start((Start)) --> Input[Ambil data Fakta: Tujuan, Level, Hari]
    Input --> FetchRules[Ambil semua Rule dari Database]
    FetchRules --> LoopStart{Rule tersedia?}
    LoopStart -- Ya --> Match{Tujuan, Level, & Hari Cocok?}
    Match -- Ya --> Fire[Pilih Rule/Program]
    Match -- Tidak --> NextRule[Cek Rule Berikutnya]
    NextRule --> LoopStart
    Fire --> Pool[Ambil Pool Exercises sesuai Level]
    Pool --> Split[Tentukan Pola Split]
    Split --> GenDetail[Generate Detail: Set, Rep, Durasi]
    GenDetail --> Save[Simpan Jadwal ke DB]
    Save --> End((End))
    LoopStart -- Tidak --> Error[Tampilkan Error: Tidak Ada Match]
    Error --> End
```

---

## 3. Sequence Diagram (Interaksi Komponen)
Menunjukkan bagaimana Controller, Service, dan Database berinteraksi.

```mermaid
sequenceDiagram
    participant M as Member (Frontend)
    participant C as WorkoutController
    participant FC as ForwardChainingService
    participant GS as WorkoutScheduleGeneratorService
    participant DB as Database

    M->>C: POST /member/workout (data profil)
    C->>DB: Simpan MemberFitnessProfile
    C->>FC: recommend(profile)
    FC->>DB: Query fc_rules (Knowledge Base)
    DB-->>FC: List of Rules
    Note over FC: Proses Matching Fakta vs Rule
    FC-->>C: Return Match Rule (Program)
    
    C->>GS: generate(member, rule, hari)
    GS->>DB: Inactive-kan jadwal lama
    GS->>DB: Query Exercises (Pool)
    DB-->>GS: Exercises Data
    Note over GS: Mapping Gerakan ke Hari & Urutan
    GS->>DB: Simpan workout_schedules & details
    GS-->>C: Return Schedule Object
    
    C-->>M: Redirect to Index (Success Message)
```

---

## 4. Entity Relationship Diagram (ERD)
Struktur data yang mendukung fitur ini.

```mermaid
erDiagram
    MEMBER ||--o| MEMBER_FITNESS_PROFILES : has
    MEMBER ||--o{ WORKOUT_SCHEDULES : follows
    FC_RULES ||--o{ WORKOUT_SCHEDULES : "applied to"
    WORKOUT_SCHEDULES ||--|{ SCHEDULE_DETAILS : contains
    EXERCISES ||--o{ SCHEDULE_DETAILS : "used in"

    MEMBER_FITNESS_PROFILES {
        int member_id FK
        string tujuan
        string level
        int hari_tersedia
        decimal berat_badan
        decimal tinggi_badan
    }

    FC_RULES {
        int id PK
        string kode_rule
        string tujuan
        string level
        int hari_min
        int hari_max
        string nama_program
    }

    WORKOUT_SCHEDULES {
        int id PK
        int member_id FK
        int fc_rule_id FK
        date tanggal_mulai
        string status
    }

    SCHEDULE_DETAILS {
        int id PK
        int workout_schedule_id FK
        int exercise_id FK
        string hari
        int urutan
        int jumlah_set
        int jumlah_rep
        int durasi_detik
    }

    EXERCISES {
        int id PK
        string nama
        string kategori
        string tipe
        string level_kesulitan
        string video_path
    }
```
