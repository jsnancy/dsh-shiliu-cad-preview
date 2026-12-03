# 十六 CAD · dsh-shiliu-cad-preview

DeepSeek Harness 안에서 DWG / DXF 도면을 바로 엽니다. 파싱과 렌더링은 페이지 안의
Rust/WebAssembly 코어인
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core)에서 실행되므로 도면
바이트가 업로드되지 않으며 CAD 서버도 필요하지 않습니다.

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · 한국어 · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="十六 CAD 패널, 다크 테마" width="900">

패널, 도면 목록, 뷰어는 하나의 사이드바 패널입니다. 위 화면은 다크 테마에서
내장 샘플 도면을 연 모습입니다.

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="十六 CAD 패널, 라이트 테마" width="900">

라이트 테마는 배경만 바꾸며, 색상은 여전히 도면 자체의 레이어 색에서 가져옵니다.

## 설치

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

**Plugins**（플러그인）에서 `dsh-shiliu-cad-preview`를 검색해 설치할 수도 있습니다.
`shiliu-cad-core`는 의존성으로 함께 설치됩니다(압축을 풀면 약 10 MB: 3.6 MB wasm
바이너리, 6.2 MB 내장 샘플 도면, 약 180 KB 스크립트).

## 사용법

사이드바에서 **十六 CAD**（Sixteen CAD）를 클릭한 뒤 도면을 고르세요:

- 내장 샘플: `AC-02-D_t8.dwg`(세그먼트 3.43 M, 텍스트 1,902개, 채우기 2,261개)
- 로컬 파일: `$DSH_HOME/shiliu-cad/files/` 아래의 `.dwg` / `.dxf`. 패널에서
  **打开本地文件**（로컬 파일 열기）를 누르거나 뷰어에 파일을 끌어다 놓아도 됩니다
- 최근: 마지막으로 연 시간 순으로 정렬된 도면(최대 24개)

조작: 휠로 커서를 중심으로 확대/축소하고, 드래그로 이동하며, 더블 클릭으로 도면 전체를
맞추고, 터치 화면에서는 두 손가락으로 확대/축소합니다. `Alt`/`Option`과 두 번의 클릭으로
거리와 방위각을 측정하고 `Esc`로 지웁니다. 패널 하단에서
**自动 / 浅色 / 深色**（자동 / 라이트 / 다크）를 전환할 수 있으며, 자동은 시스템 테마를
따릅니다.

## 기능

- DWG(R2004 / R2010 컨테이너)와 ASCII DXF: 선분, 호, 폴리선, 채우기, 텍스트, 블록 삽입,
  속성 텍스트, 치수, 선종류(파선 패턴), 선 가중치
- 세그먼트를 클릭하면 강조 표시됩니다(Shift/Cmd를 누르면 최대 64개까지 추가
  선택됩니다). `Esc` 또는 빈 곳을 클릭하면 선택이 해제됩니다
- 색상은 도면 자체의 레이어 색을 따르고, 다크/라이트 테마는 배경만 전환합니다
- 큰 도면을 열 때는 module worker에서 파싱하고, 메인 스레드는 업로드와 렌더링만
  담당합니다
- 청크 단위 장면(`.cads` v3)과 청크별 컬링: 이동과 확대/축소 시 페이지를 다시
  래스터화하지 않고, 조작하지 않는 동안에는 다시 그리지 않습니다

## 성능(실제 도면, Apple M5 / Metal, 1440×940)

| 도면 | 세그먼트 | 텍스트 | 채우기 | 프레임 | wasm 힙 최대치 |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg(6.2 MB) | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg(1.3 MB) | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

큰 도면의 디코딩(약 30 ms)은 worker에서 이루어지고 메인 스레드는 GPU 업로드만
담당하므로, 도면을 여는 동안에도 패널은 계속 조작할 수 있습니다.

## 제한

- DWG 지원 범위는 R2004 / R2010 컨테이너 계열입니다. 외부 래스터 파일을 참조하는 이미지
  엔터티와 페이퍼 공간 레이아웃 뷰포트는 아직 그리지 않습니다.
- DXF의 SPLINE, 3DFACE, 외부 참조, 독립 ELLIPSE, SHX 폰트는 아직 지원하지 않습니다.
  해치 채우기는 45° 방향으로 해석적으로 그립니다.

## 라이선스

MIT. 코어 컴포넌트 `shiliu-cad-core`는 Apache-2.0입니다.
