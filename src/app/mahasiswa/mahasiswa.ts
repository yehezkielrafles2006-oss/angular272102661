import { AfterViewInit, Component, Renderer2 } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';

declare const Tabulator: any;
declare const bootstrap: any;

// anne putri miranda - 231103875
@Component({
  selector: 'app-mahasiswa',
  standalone: true,
  imports: [Header, Sidebar, Footer],
  templateUrl: './mahasiswa.html',
  styleUrl: './mahasiswa.css'
})
export class Mahasiswa implements AfterViewInit {
  private api = 'https://stmikpontianak.cloud/011100862/';
  table: any;

  constructor(private http: HttpClient, private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    this.renderer.removeClass(document.body, 'sidebar-open');

    this.renderer.addClass(document.body, 'sidebar-collapse');
    const m = window.innerWidth < 768; // di HP semua kolom selain NIM masuk ke detail
    const w = (desktop: number) => (m ? 9999 : desktop);

    this.table = new Tabulator('#tabulator-mahasiswa', {
      layout: 'fitColumns',
      responsiveLayout: 'collapse',
      responsiveLayoutCollapseStartOpen: false,
      responsiveLayoutCollapseFormatter: (data: any[]) => {
        const t = document.createElement('table');
        t.className = 'table table-sm table-borderless mb-0 ms-3';
        data.forEach(c => {
          t.insertAdjacentHTML('beforeend',
            `<tr><td class="fw-bold" style="width:140px">${c.title}</td><td>: ${c.value}</td></tr>`);
        });
        return t;
      },
      pagination: true,
      paginationSize: 10,
      placeholder: 'Memuat data...',
      columns: [
        { formatter: 'responsiveCollapse', width: 40, hozAlign: 'center', headerSort: false, resizable: false, visible: m },
        { title: 'NIM', field: 'NIM', responsive: 0, minWidth: 110 },
        { title: 'Nama', field: 'Nama', responsive: 1, minWidth: w(150) },
        {
          title: 'Jenis Kelamin', field: 'JenisKelamin', responsive: 2, minWidth: w(130),
          formatter: (c: any) => c.getValue().toLowerCase().includes('perempuan')
            ? "Perempuan <i class='bi bi-gender-female text-danger'></i>"
            : "Laki-laki <i class='bi bi-gender-male text-primary'></i>"
        },
        {
          title: 'Tempat, Tgl Lahir', field: 'TempatLahir', responsive: 3, minWidth: w(170),
          formatter: (c: any) => `${c.getData().TempatLahir}, ${c.getData().TanggalLahir}`
        },
        { title: 'JP', field: 'JP', responsive: 4, minWidth: w(80) },
        { title: 'Alamat', field: 'Alamat', responsive: 5, minWidth: w(180) },
        { title: 'Status', field: 'StatusNikah', responsive: 6, minWidth: w(110) },
        { title: 'Tahun Masuk', field: 'TahunMasuk', responsive: 7, minWidth: w(110) }
      ]
    });

    this.table.on('tableBuilt', () => this.bindMahasiswa());
  }

  bindMahasiswa(): void {
    this.http.get<any[]>(this.api + 'tampilMahasiswa.php')
      .subscribe(data => this.table.setData(data));
  }

  ubahUkuran(ukuran: string): void {
    this.table.setPageSize(Number(ukuran));
  }

  cari(kata: string): void {
    const q = kata.trim().toLowerCase();
    this.table.setFilter((row: any) => Object.values(row).join(' ').toLowerCase().includes(q));
  }

  postRecord(): void {
    const getVal = (id: string) =>
      (document.getElementById(id) as HTMLInputElement | HTMLSelectElement)?.value?.trim() || '';

    const alamat = getVal('alamatText');
    const jenisKelamin = getVal('jenisKelaminSelect');
    const jp = getVal('jpSelect');
    const nama = getVal('namaText');
    const nim = getVal('nimText');
    const statusNikah = getVal('statusNikahSelect');
    const tahunMasuk = getVal('tahunMasukText');
    const tanggalLahir = getVal('tanggalLahirText');
    const tempatLahir = getVal('tempatLahirText');

    // VALIDASI
    if (!nim || !nama || !tempatLahir || !tanggalLahir || !alamat || !tahunMasuk) {
      alert('Semua data wajib diisi!');
      return;
    }

    const url =
      'https://stmikpontianak.cloud/011100862/tambahMahasiswa.php?' +
      'alamat=' + encodeURIComponent(alamat) +
      '&jenisKelamin=' + encodeURIComponent(jenisKelamin) +
      '&jp=' + encodeURIComponent(jp) +
      '&nama=' + encodeURIComponent(nama) +
      '&nim=' + encodeURIComponent(nim) +
      '&statusPernikahan=' + encodeURIComponent(statusNikah) +
      '&tahunMasuk=' + encodeURIComponent(tahunMasuk) +
      '&tanggalLahir=' + encodeURIComponent(tanggalLahir) +
      '&tempatLahir=' + encodeURIComponent(tempatLahir);

    this.http.get(url).subscribe((data: any) => {
      alert(data.status + ' --> ' + data.message);

      this.bindMahasiswa();

      // Bootstrap 5 native modal hide (replaces $("#tambahModal").modal("hide"))
      const modalEl = document.getElementById('tambahModal');
      if (modalEl) {
        const modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
        modalInstance.hide();
      }
    });
  }
}
