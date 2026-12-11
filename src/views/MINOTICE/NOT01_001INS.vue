<!--
  NOT01_001INS 공지사항
  2026-12-10 개편: 팝업 대신 한 화면 안에서 목록 → 상세 → 등록·수정 으로 바뀌는 게시판 방식
  기존 MiPlatform(NOT01_001INS / NOT01_002INS / NOT01_003INS / NOT01_001INS_POP / NOT01_003INS_POP) 권한·검증 그대로 유지
  - 글쓰기: 본사 계정(lngPositionType=1)만, 삼천리(1954)는 권한 80 만
  - 수정·삭제 버튼: 본사 계정만 / 수정: 본인 글 + 비밀번호 / 삭제: 본인 글 + 비밀번호, 권한 90 은 비밀번호 없이 모든 글
  - 상세 열람 시 읽음 기록(웹) / 브레드앤코(1344) 권한 99·90: 매장별 확인 현황
  - 매장그룹 9999: 전체공지·POS다시알림 사용 / 그 밖의 그룹: 예약공지 사용
-->
<template>
  <div class="nt-page pl-5">
    <!-- ===================== 목록 ===================== -->
    <section v-if="view === 'list'" class="nt-card nt-card--list">
      <header class="nt-head">
        <div class="nt-title">
          <span class="nt-title-bar"></span>
          <span>공지사항</span>
          <span class="nt-count">전체 {{ totalCount.toLocaleString() }}건</span>
        </div>
        <button v-if="canWrite" class="button new" @click="openWrite">글쓰기</button>
      </header>

      <div class="nt-search">
        <select v-model="searchOption" class="nt-input nt-search-select">
          <option v-for="o in searchOptionList" :key="o.strDCode" :value="o.strDCode">
            {{ o.strDName }}
          </option>
        </select>
        <input
          v-model="searchValue"
          type="text"
          class="nt-input nt-search-input"
          placeholder="검색어를 입력하세요"
          @keydown.enter.prevent="doSearch" />
        <button class="button search" @click="doSearch">조회</button>
        <button
          class="button primary nt-detail-toggle"
          :class="{ 'is-open': filterOpen }"
          :aria-expanded="filterOpen"
          @click="filterOpen = !filterOpen">
          <svg viewBox="0 0 24 24" class="nt-ico nt-detail-caret" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          상세
          <span v-if="appliedFilter" class="nt-detail-dot" aria-label="상세 조건 적용 중"></span>
        </button>
        <button class="button primary" @click="resetSearch">
          <svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true">
            <path d="M4 4v6h6" />
            <path d="M5.5 15a7.5 7.5 0 1 0 1.2-7.6L4 10" />
          </svg>
          초기화
        </button>
        <div class="nt-seg" role="group" aria-label="정렬">
          <button
            v-for="o in SORT_OPTIONS"
            :key="o.value"
            class="nt-seg-btn"
            :class="{ 'is-on': sortType === o.value }"
            @click="changeSort(o.value)">
            {{ o.label }}
          </button>
        </div>
        <span v-if="!sortedApiOk" class="nt-sort-warn">정렬 기능 서버 반영 전이라 기존 순서(상단게시 먼저)로 보여 드립니다.</span>
        <span v-for="c in filterChips" :key="c.key" class="nt-fchip">
          {{ c.label }}
          <button type="button" :aria-label="c.label + ' 조건 해제'" @click="removeFilter(c.key)">✕</button>
        </span>

        <!-- 상세 조회 조건: [상세]를 눌렀을 때만 펼친다. [조회]를 눌러야 적용 -->
        <div v-show="filterOpen" class="nt-detail">
          <label class="nt-detail-item">
            <span class="nt-detail-label">구분</span>
            <select v-model="filterForm.important" class="nt-input nt-detail-select">
              <option value="">전체</option>
              <option value="1">중요</option>
              <option value="0">일반</option>
            </select>
          </label>
          <label class="nt-detail-item">
            <span class="nt-detail-label">유형</span>
            <select v-model="filterForm.noticeType" class="nt-input nt-detail-select">
              <option value="">전체</option>
              <option v-for="o in noticeTypeList" :key="o.strDCode" :value="String(o.strDCode)">{{ o.strDName }}</option>
            </select>
          </label>
          <div class="nt-detail-item">
            <span class="nt-detail-label">작성기간</span>
            <input v-model="filterForm.from" type="date" class="nt-input nt-detail-date" aria-label="작성기간 시작" />
            <span class="nt-detail-tilde">~</span>
            <input v-model="filterForm.to" type="date" class="nt-input nt-detail-date" aria-label="작성기간 끝" />
            <button v-for="q in QUICK_RANGES" :key="q.months" type="button" class="nt-quick" @click="setQuickRange(q.months)">
              {{ q.label }}
            </button>
          </div>
        </div>
      </div>

      <div ref="tableWrap" class="nt-table-wrap">
        <table class="nt-table">
          <colgroup>
            <col style="width: 5.5rem" />
            <col style="width: 6.5rem" />
            <col />
            <col style="width: 3.5rem" />
            <col style="width: 8rem" />
            <col style="width: 7.5rem" />
            <col style="width: 5rem" />
          </colgroup>
          <thead>
            <tr>
              <th>구분</th>
              <th>유형</th>
              <th class="text-left">제목</th>
              <th>첨부</th>
              <th>작성자</th>
              <th>작성일</th>
              <th>조회</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in listRows"
              :key="row.lngSeqID"
              :class="{ 'is-important': isImportantRow(row), 'is-unread': isUnreadRow(row) }"
              @click="openDetail(row.lngSeqID)">
              <td>
                <span v-if="isImportantRow(row)" class="nt-badge nt-badge--important">
                  {{ row.strImportantName }}
                </span>
                <span v-else class="nt-muted">{{ row.strImportantName }}</span>
              </td>
              <td>
                <span v-if="row.strNotice" class="nt-badge nt-badge--type" :class="{ 'nt-badge--urgent': isUrgentType(row.strNotice) }">{{ row.strNotice }}</span>
              </td>
              <td class="text-left nt-subject">
                <span class="nt-subject-text">
                  <span v-if="sortType === '2' && String(row.strTopDist) === '1'" class="nt-badge nt-badge--top">상단</span>
                  <span class="nt-subject-title">{{ row.strSubject }}</span>
                  <span v-if="isUnreadRow(row)" class="nt-new" title="아직 읽지 않은 새 공지">N</span>
                </span>
              </td>
              <td>
                <svg
                  v-if="hasFile(row)"
                  viewBox="0 0 24 24"
                  class="nt-ico nt-ico--clip"
                  aria-label="첨부파일 있음">
                  <path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4l7.9-7.9" />
                </svg>
              </td>
              <td class="nt-ellipsis">{{ row.strWriter }}</td>
              <td>{{ row.dtmWriteDate }}</td>
              <td>{{ row.lngReadCnt }}</td>
            </tr>
            <tr v-if="!listLoading && listRows.length === 0">
              <td colspan="7" class="nt-empty">
                {{ appliedSearch ? "검색된 항목이 없습니다." : "등록된 공지가 없습니다." }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav class="nt-pager" aria-label="페이지">
        <button class="nt-page-btn" :disabled="page <= 1" @click="goPage(1)" aria-label="처음">«</button>
        <button class="nt-page-btn" :disabled="page <= 1" @click="goPage(page - 1)" aria-label="이전">‹</button>
        <button
          v-for="p in pageNumbers"
          :key="p"
          class="nt-page-btn"
          :class="{ 'is-current': p === page }"
          @click="goPage(p)">
          {{ p }}
        </button>
        <button class="nt-page-btn" :disabled="page >= maxPage" @click="goPage(page + 1)" aria-label="다음">›</button>
        <button class="nt-page-btn" :disabled="page >= maxPage" @click="goPage(maxPage)" aria-label="마지막">»</button>
      </nav>
    </section>

    <!-- ===================== 상세 ===================== -->
    <section v-else-if="view === 'detail'" class="nt-card">
      <header class="nt-head">
        <button class="button primary" @click="backToList">
          <svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          목록
        </button>
        <div class="nt-head-actions">
          <button v-if="canReadStatus" class="button primary" @click="openReadStatus">
            매장별 확인 현황
          </button>
          <template v-if="canEditDelete">
            <button class="button edit" @click="requestEdit">수정</button>
            <button class="button delete" @click="requestDelete">삭제</button>
          </template>
        </div>
      </header>

      <article v-if="detail" class="nt-article">
        <div class="nt-article-badges">
          <span v-if="detail.strImportant === '1'" class="nt-badge nt-badge--important">중요</span>
          <span
            v-if="noticeTypeName(detail.lngNoticeType)"
            class="nt-badge nt-badge--type"
            :class="{ 'nt-badge--urgent': isUrgentType(noticeTypeName(detail.lngNoticeType)) }">
            {{ noticeTypeName(detail.lngNoticeType) }}
          </span>
        </div>
        <h1 class="nt-article-title">{{ detail.strSubject }}</h1>
        <div class="nt-article-meta">
          <span>{{ detail.strWriter }}</span>
          <span class="nt-dot"></span>
          <span>{{ detail.dtmWriteDate }}</span>
          <span class="nt-dot"></span>
          <span>조회 {{ detail.lngReadCnt }}</span>
        </div>

        <div class="nt-article-body content-wrapper" v-html="detailBodyHtml"></div>

        <div class="nt-files">
          <div class="nt-files-title">
            <svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true">
              <path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4l7.9-7.9" />
            </svg>
            첨부파일 {{ detailFiles.length }}건
          </div>
          <ul v-if="detailFiles.length" class="nt-file-list">
            <li v-for="f in detailFiles" :key="f.lngSeqNo">
              <a :href="fileUrl(f.strFilePath)" target="_blank" rel="noopener noreferrer">
                {{ f.strFileName }}
              </a>
              <span class="nt-muted">{{ formatSize(f.lngFileSize) }}</span>
            </li>
          </ul>
        </div>

        <div class="nt-prevnext">
          <button :disabled="!prevRow" @click="prevRow && openDetail(prevRow.lngSeqID)">
            <span class="nt-prevnext-label">이전글</span>
            <span class="nt-ellipsis">{{ prevRow ? prevRow.strSubject : "이전글이 없습니다." }}</span>
          </button>
          <button :disabled="!nextRow" @click="nextRow && openDetail(nextRow.lngSeqID)">
            <span class="nt-prevnext-label">다음글</span>
            <span class="nt-ellipsis">{{ nextRow ? nextRow.strSubject : "다음글이 없습니다." }}</span>
          </button>
        </div>
      </article>
    </section>

    <!-- ===================== 등록·수정 ===================== -->
    <section v-else-if="view === 'edit'" class="nt-card nt-card--edit">
      <header class="nt-head">
        <div class="nt-title">
          <span class="nt-title-bar"></span>
          <span>공지사항 {{ form.saveType === "U" ? "수정" : "등록" }}</span>
        </div>
        <div class="nt-head-actions">
          <button class="button primary" @click="cancelEdit">
            <svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9 9l6 6M15 9l-6 6" />
            </svg>
            취소
          </button>
          <button class="button save" @click="saveNotice">저장</button>
        </div>
      </header>

      <div class="nt-form">
        <!-- 기본 정보 -->
        <div class="nt-sec">
          <div class="nt-sec-title"><span class="nt-sec-ico nt-sec-ico--info"><svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></svg></span>기본 정보</div>
          <div class="nt-grid">
            <label class="nt-label">작성자</label>
            <div class="nt-field">
              <input v-model="form.writer" type="text" class="nt-input" maxlength="16" />
            </div>
            <label class="nt-label">브랜드</label>
            <div class="nt-field">
              <input :value="brandName" type="text" class="nt-input" disabled />
            </div>

            <label class="nt-label">제목</label>
            <div class="nt-field nt-span3 nt-title-row">
              <select v-model="form.noticeType" class="nt-input nt-type-select" title="유형">
                <option v-for="o in noticeTypeList" :key="o.strDCode" :value="o.strDCode">
                  {{ o.strDName || "유형 없음" }}
                </option>
              </select>
              <input
                v-model="form.subject"
                type="text"
                class="nt-input"
                :maxlength="isGroup9999 ? 50 : 300"
                placeholder="제목을 입력하세요" />
            </div>

            <label class="nt-label">비밀번호</label>
            <div class="nt-field">
              <input
                v-model="form.password"
                type="text"
                class="nt-input nt-input--secret"
                autocomplete="off"
                spellcheck="false"
                placeholder="4자리 이상"
                @input="onSecretInput($event, form, 'password', 'form')"
                @compositionend="onSecretInput($event, form, 'password', 'form')" />
            </div>
            <div class="nt-help nt-span2">
              수정·삭제할 때 이 비밀번호를 확인합니다.
              <span v-if="secretHint.form" class="nt-secret-hint">한글은 입력되지 않습니다. 한/영 키를 확인하세요.</span>
            </div>
          </div>
        </div>

        <!-- 공지 대상 -->
        <div class="nt-sec">
          <div class="nt-sec-title"><span class="nt-sec-ico nt-sec-ico--target"><svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.3c2.2.8 3.5 2.8 3.5 5.7" /></svg></span>공지 대상</div>
          <div class="nt-target">
            <label class="nt-check">
              <input v-model="form.allStore" type="checkbox" />
              전체공지
            </label>
            <button
              v-for="t in targetButtons"
              :key="t.key"
              class="nt-chip"
              :class="{ 'is-on': t.count > 0 }"
              :disabled="form.allStore"
              @click="openTarget(t.key)">
              {{ t.label }}
              <span v-if="t.count > 0" class="nt-chip-count">{{ t.count }}</span>
            </button>
          </div>
          <div class="nt-help">◎ 매장별 공지는 공지 이후 새로 생긴 매장에는 적용되지 않습니다.</div>
        </div>

        <!-- 게시 설정 -->
        <div class="nt-sec">
          <div class="nt-sec-title"><span class="nt-sec-ico nt-sec-ico--setting"><svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg></span>게시 설정</div>
          <div class="nt-grid">
            <label class="nt-label">중요여부</label>
            <div class="nt-field">
              <select v-model="form.important" class="nt-input">
                <option v-for="o in importantList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
              </select>
            </div>
            <label class="nt-label">상단게시</label>
            <div class="nt-field">
              <select v-model="form.topDist" class="nt-input">
                <option v-for="o in topDistList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
              </select>
            </div>

            <label class="nt-label">POS 공지</label>
            <div class="nt-field">
              <select v-model="form.posDown" class="nt-input" :class="{ 'is-on': form.posDown === '1' }">
                <option v-for="o in useList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
              </select>
            </div>
            <label class="nt-label">모바일웹 알림</label>
            <div class="nt-field nt-field--col">
              <select v-model="form.appPush" class="nt-input" :class="{ 'is-on': form.appPush === '1' }" @change="onPushChange">
                <option v-for="o in useList" :key="o.strDCode" :value="o.strDCode">
                  {{ o.strDCode === "1" ? o.strDName + " (안드로이드 사용자만 가능)" : o.strDName }}
                </option>
              </select>
              <span class="nt-help">사용하면 모바일웹 알림을 허용한 휴대폰으로 공지 알림이 갑니다.</span>
            </div>

            <label class="nt-label">팝업공지</label>
            <div class="nt-field">
              <select v-model="form.popup" class="nt-input" :class="{ 'is-on': form.popup === '1' }">
                <option v-for="o in useList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
              </select>
            </div>
            <label class="nt-label">팝업공지 기간</label>
            <div class="nt-field nt-range">
              <input v-model="form.popupFrom" type="date" class="nt-input" :disabled="form.popup !== '1'" />
              <span>~</span>
              <input v-model="form.popupTo" type="date" class="nt-input" :disabled="form.popup !== '1'" />
            </div>

            <template v-if="isGroup9999">
              <label class="nt-label">전체공지</label>
              <div class="nt-field">
                <select v-model="form.allInform" class="nt-input" :class="{ 'is-on': form.allInform === '1' }">
                  <option v-for="o in useList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
                </select>
              </div>
              <label class="nt-label">전체공지 기간</label>
              <div class="nt-field nt-range">
                <input v-model="form.informFrom" type="date" class="nt-input" />
                <span>~</span>
                <input v-model="form.informTo" type="date" class="nt-input" />
              </div>

              <label class="nt-label">POS 다시알림</label>
              <div class="nt-field">
                <select v-model="form.reAlarm" class="nt-input" :class="{ 'is-on': form.reAlarm === '1' }">
                  <option v-for="o in useList" :key="o.strDCode" :value="o.strDCode">{{ o.strDName }}</option>
                </select>
              </div>
              <label class="nt-label">다시알림 기간</label>
              <div class="nt-field nt-range">
                <input v-model="form.reAlarmFrom" type="date" class="nt-input" />
                <span>~</span>
                <input v-model="form.reAlarmTo" type="date" class="nt-input" />
              </div>
            </template>

            <template v-else>
              <label class="nt-label">예약공지</label>
              <div class="nt-field nt-span3 nt-range">
                <label class="nt-check">
                  <input v-model="form.reserve" type="checkbox" @change="onReserveChange" />
                  사용
                </label>
                <input v-model="form.reserveDate" type="date" class="nt-input nt-w-date" :disabled="!form.reserve" />
                <select v-model="form.reserveHour" class="nt-input nt-w-hour" :disabled="!form.reserve">
                  <option v-for="h in 24" :key="h" :value="String(h - 1)">{{ String(h - 1).padStart(2, "0") }}시</option>
                </select>
              </div>
            </template>
          </div>
        </div>

        <!-- 본문 -->
        <div class="nt-sec">
          <div class="nt-sec-title"><span class="nt-sec-ico nt-sec-ico--body"><svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg></span>공지 내용</div>
          <div class="nt-editor">
            <CkEditor
              :key="editorKey"
              :content="editorInitial"
              :uploadImage="uploadBodyImage"
              placeholder=""
              @editorData="onEditorData" />
          </div>
        </div>

        <!-- 첨부 -->
        <div class="nt-sec">
          <div class="nt-sec-title nt-sec-title--row">
            <span class="nt-sec-title-main"><span class="nt-sec-ico nt-sec-ico--file"><svg viewBox="0 0 24 24" class="nt-ico" aria-hidden="true"><path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-2.9-2.9l7.8-7.8" /></svg></span>첨부파일 <span class="nt-muted">({{ form.files.length }}/{{ MAX_FILES }}, 파일당 10MB 미만)</span></span>
            <span class="nt-head-actions">
              <button class="pnc-sub-btn" @click="fileInput?.click()">파일 추가</button>
              <input ref="fileInput" type="file" multiple class="hidden" @change="onFilePicked" />
            </span>
          </div>
          <ul v-if="form.files.length" class="nt-file-list nt-file-list--edit">
            <li v-for="(f, i) in form.files" :key="f.key">
              <span class="nt-ellipsis">
                {{ f.name }}
                <span v-if="f.isNew" class="nt-badge nt-badge--new">새 파일</span>
              </span>
              <span class="nt-muted">{{ formatSize(f.size) }}</span>
              <button class="nt-icon-btn" aria-label="첨부 삭제" @click="removeFile(i)">
                <svg viewBox="0 0 24 24" class="nt-ico"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </li>
          </ul>
          <div v-else class="nt-help">첨부한 파일이 없습니다.</div>
        </div>
      </div>
    </section>
  </div>

  <Teleport to="body">
    <!-- 비밀번호 확인 (수정·삭제) -->
    <div v-if="pwdDialog.open" class="nt-overlay" @click.self="pwdDialog.open = false">
      <div class="nt-dialog nt-dialog--sm" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>비밀번호 확인</span>
          <button class="nt-icon-btn" aria-label="닫기" @click="pwdDialog.open = false">
            <svg viewBox="0 0 24 24" class="nt-ico"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div class="nt-dialog-body">
          <p class="nt-help">공지를 등록할 때 입력한 비밀번호를 입력하세요.</p>
          <input
            ref="pwdInput"
            v-model="pwdDialog.value"
            type="text"
            class="nt-input nt-input--secret"
            autocomplete="off"
            spellcheck="false"
            @input="onSecretInput($event, pwdDialog, 'value', 'dialog')"
            @compositionend="onSecretInput($event, pwdDialog, 'value', 'dialog')"
            @keydown.enter.prevent="confirmPassword" />
          <p v-if="secretHint.dialog" class="nt-secret-hint">한글은 입력되지 않습니다. 한/영 키를 확인하세요.</p>
        </div>
        <div class="nt-dialog-foot">
          <button class="pnc-sub-btn pnc-sub-btn--gray" @click="pwdDialog.open = false">취소</button>
          <button
            class="pnc-sub-btn"
            :class="pwdDialog.mode === 'D' ? 'pnc-sub-btn--rose' : ''"
            @click="confirmPassword">
            {{ pwdDialog.mode === "D" ? "삭제" : "수정" }}
          </button>
        </div>
      </div>
    </div>

    <!-- 매장별 확인 현황 (브레드앤코 1344 권한 99·90) -->
    <div v-if="readStatus.open" class="nt-overlay" @click.self="readStatus.open = false">
      <div class="nt-dialog nt-dialog--md" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>매장별 공지 확인 여부</span>
          <div class="nt-head-actions">
            <label class="nt-check">
              <input v-model="readStatus.unreadOnly" type="checkbox" @change="loadReadStatus" />
              미확인만
            </label>
            <button class="pnc-sub-btn" @click="readStatus.excel = !readStatus.excel">
              엑셀
            </button>
            <button class="nt-icon-btn" aria-label="닫기" @click="readStatus.open = false">
              <svg viewBox="0 0 24 24" class="nt-ico"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div class="nt-dialog-sub">제목: {{ readStatus.subject }}</div>
        <div class="nt-dialog-grid">
          <Realgrid
            :progname="'NOT01_001INS_POP'"
            :progid="1"
            :rowData="readStatus.rows"
            :rowStateeditable="false"
            :setStateBar="false"
            :exporttoExcel="readStatus.excel"
            :documentTitle="'NOT01_001INS'" />
        </div>
      </div>
    </div>

    <!-- 공지 대상: 권한별 -->
    <div v-if="target.open === 'admin'" class="nt-overlay">
      <div class="nt-dialog nt-dialog--lg" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>권한별 공지</span>
          <div class="nt-head-actions">
            <button class="pnc-sub-btn" @click="showAdminUsers">공지계정 확인</button>
            <button class="pnc-sub-btn pnc-sub-btn--gray" @click="clearAdmin">초기화</button>
            <button class="pnc-sub-btn" @click="target.open = ''">선택완료</button>
          </div>
        </div>
        <div class="nt-pick">
          <div class="nt-pick-col">
            <div class="nt-pick-title">권한그룹 선택 <span class="nt-muted">(선택 {{ adminCodes.length }})</span></div>
            <div class="nt-pick-grid">
              <Realgrid
                :progname="'NOT01_001INS_VUE'"
                :progid="1"
                :rowStateeditable="false"
                :setStateBar="false"
                :initCheckAct="initAct.admin"
                @gridReady="initAct.admin = !initAct.admin"
                :initCheckValue="adminCodes.join(',')"
                :initCheckColumn="'lngUserAdminID'"
                :checkAll="clearAct.admin"
                :rowData="adminList"
                @checkedRowData="(e) => (adminCodes = e.map((r) => r.lngUserAdminID))" />
            </div>
          </div>
          <div class="nt-pick-col">
            <div class="nt-pick-title">공지계정 리스트</div>
            <div class="nt-pick-grid">
              <Realgrid :progname="'NOT01_001INS_VUE'" :progid="2" :rowStateeditable="false" :setStateBar="false" :rowData="adminUsers" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 공지 대상: 팀별 -->
    <div v-if="target.open === 'team'" class="nt-overlay">
      <div class="nt-dialog nt-dialog--lg" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>팀별 공지</span>
          <div class="nt-head-actions">
            <button class="pnc-sub-btn" @click="showTeamUsers">공지계정 확인</button>
            <button class="pnc-sub-btn pnc-sub-btn--gray" @click="clearTeam">초기화</button>
            <button class="pnc-sub-btn" @click="target.open = ''">선택완료</button>
          </div>
        </div>
        <div class="nt-pick">
          <div class="nt-pick-col">
            <div class="nt-pick-title">팀 선택 <span class="nt-muted">(선택 {{ teamCodes.length }})</span></div>
            <div class="nt-pick-grid">
              <Realgrid
                :progname="'NOT01_001INS_VUE'"
                :progid="3"
                :rowStateeditable="false"
                :setStateBar="false"
                :initCheckAct="initAct.team"
                @gridReady="initAct.team = !initAct.team"
                :initCheckValue="teamCodes.join(',')"
                :initCheckColumn="'lngCode'"
                :checkAll="clearAct.team"
                :rowData="teamList"
                @checkedRowData="(e) => (teamCodes = e.map((r) => r.lngCode))" />
            </div>
          </div>
          <div class="nt-pick-col">
            <div class="nt-pick-title">공지계정 리스트</div>
            <div class="nt-pick-grid">
              <Realgrid :progname="'NOT01_001INS_VUE'" :progid="4" :rowStateeditable="false" :setStateBar="false" :rowData="teamUsers" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 공지 대상: SC별 -->
    <div v-if="target.open === 'sc'" class="nt-overlay">
      <div class="nt-dialog nt-dialog--lg" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>SC별 공지</span>
          <div class="nt-head-actions">
            <button class="pnc-sub-btn" @click="showScUsers">공지계정 확인</button>
            <button class="pnc-sub-btn pnc-sub-btn--gray" @click="clearSc">초기화</button>
            <button class="pnc-sub-btn" @click="target.open = ''">선택완료</button>
          </div>
        </div>
        <div class="nt-pick">
          <div class="nt-pick-col">
            <div class="nt-pick-title">SC 선택 <span class="nt-muted">(선택 {{ scCodes.length }})</span></div>
            <div class="nt-pick-grid">
              <Realgrid
                :progname="'NOT01_001INS_VUE'"
                :progid="5"
                :rowStateeditable="false"
                :setStateBar="false"
                :initCheckAct="initAct.sc"
                @gridReady="initAct.sc = !initAct.sc"
                :initCheckValue="scCodes.join(',')"
                :initCheckColumn="'lngCode'"
                :checkAll="clearAct.sc"
                :rowData="scList"
                @checkedRowData="(e) => (scCodes = e.map((r) => r.lngCode))" />
            </div>
          </div>
          <div class="nt-pick-col">
            <div class="nt-pick-title">공지계정 리스트</div>
            <div class="nt-pick-grid">
              <Realgrid :progname="'NOT01_001INS_VUE'" :progid="6" :rowStateeditable="false" :setStateBar="false" :rowData="scUsers" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 공지 대상: 매장별 -->
    <div v-if="target.open === 'store'" class="nt-overlay">
      <div class="nt-dialog nt-dialog--lg" role="dialog" aria-modal="true">
        <div class="nt-dialog-head">
          <span>매장별 공지</span>
          <div class="nt-head-actions">
            <button class="pnc-sub-btn" @click="target.open = ''">선택완료</button>
          </div>
        </div>
        <div class="nt-pick nt-pick--store">
          <div class="nt-pick-col">
            <div class="nt-pick-title nt-pick-title--row">
              <span>매장 선택</span>
              <input v-model="storeSearch" type="text" class="nt-input nt-input--sm" placeholder="매장명 검색" />
            </div>
            <div class="nt-pick-grid">
              <Realgrid
                :progname="'NOT01_001INS_VUE'"
                :progid="7"
                :rowStateeditable="false"
                :setStateBar="false"
                :checkAll="clearAct.storeLeft"
                :searchWord3="storeSearch"
                :searchColId="'strName'"
                :rowData="storeList"
                @checkedRowData="(e) => (storeLeftChecked = e)" />
            </div>
          </div>
          <div class="nt-pick-move">
            <button class="pnc-sub-btn" aria-label="선택 매장 추가" @click="addStores">추가 ›</button>
            <button class="pnc-sub-btn" aria-label="선택 매장 빼기" @click="removeStores">‹ 빼기</button>
          </div>
          <div class="nt-pick-col">
            <div class="nt-pick-title">공지 대상 매장 <span class="nt-muted">({{ selectedStores.length }})</span></div>
            <div class="nt-pick-grid">
              <Realgrid
                :progname="'NOT01_001INS_VUE'"
                :progid="7"
                :rowStateeditable="false"
                :setStateBar="false"
                :checkAll="clearAct.storeRight"
                :rowData="selectedStores"
                @checkedRowData="(e) => (storeRightChecked = e)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { getCommonList } from "@/api/common";
import {
  deleteNoticeDoc,
  deleteNoticeFiles,
  getAdminUserList,
  getInitNoticeInfo,
  getNoticeDocCount,
  getNoticeDocCountFiltered,
  getNoticeListFiltered,
  getNoticeDocDetail,
  getNoticeList2,
  getNoticeListSorted,
  getNoticeReadStatus,
  getSCUserList,
  getTeamUserList,
  saveNoticeDocReserve,
  saveNoticeFileInsert,
  setNoticeReadInfo,
  setNoticeUserRead,
  getNoticeUnreadCount,
  uploadNoticeFile,
} from "@/api/minotice";
import CkEditor from "@/components/ckEditor.vue";
import Realgrid from "@/components/realgrid.vue";
import { PNC_API_ORIGIN } from "@/constants/pncHosts";
import { countLocalImages, fixNoticeHtml, fixNoticeUrl, hideLocalImages } from "@/utils/noticeAssetUrl";
import store from "@/store";
import Swal from "sweetalert2";
import { v4 } from "uuid";
import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

/* ------------------------------------------------------------------
 * 상수
 * ------------------------------------------------------------------ */
const PAGE_SIZE = 20; // 기존 목록 API 의 한 페이지 건수 (프로시저 고정값)
const MAX_FILES = 10; // 첨부 최대 개수 (기존 MiPlatform 기준)
const MAX_FILE_BYTES = 10000000; // 10MB 미만 (기존 기준)
const BLOCKED_EXT = ["aspx", "asp", "ashx", "asmx", "ascx", "asax", "config", "cs", "js", "exe", "dll", "bat", "cmd", "ps1", "vbs", "cshtml", "php", "jsp"];
/** 예전 MiPlatform 이 올린 파일(/Storage/Notice/...)은 API 서버로 복사해 두고 그 주소로 연다 (src/utils/noticeAssetUrl.js) */
const LEGACY_NOTICE_ORIGIN = PNC_API_ORIGIN;
/** 새로 올리는 파일 주소 (API 서버 MINOTICE/FileUpload.ashx 저장 위치) */
const NEW_NOTICE_ORIGIN = PNC_API_ORIGIN;

const route = useRoute();
const router = useRouter();
const user = computed(() => store.state.userData || {});
const groupCd = computed(() => String(user.value.lngStoreGroup ?? ""));
const adminId = computed(() => String(user.value.lngUserAdminID ?? ""));

/* ------------------------------------------------------------------
 * 권한 (기존 MiPlatform 조건 그대로)
 * ------------------------------------------------------------------ */
const isHQ = computed(() => String(user.value.lngPositionType) === "1");
const canWrite = computed(
  () => isHQ.value && !(groupCd.value === "1954" && adminId.value !== "80")
);
const canEditDelete = computed(() => isHQ.value);
const canReadStatus = computed(
  () => groupCd.value === "1344" && (adminId.value === "99" || adminId.value === "90")
);
const isGroup9999 = computed(() => groupCd.value === "9999");

/* ------------------------------------------------------------------
 * 공통 유틸
 * ------------------------------------------------------------------ */
const alertMsg = (text, icon = "warning") =>
  Swal.fire({ title: icon === "error" ? "오류" : "안내", text, icon, confirmButtonText: "확인" });

const todayStr = (addDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const toYmd = (v) => String(v || "").replace(/-/g, "").slice(0, 8);
const toDateInput = (v) => {
  const s = String(v || "").replace(/[^0-9]/g, "");
  return s.length >= 8 ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : "";
};
const formatSize = (v) => {
  const n = Number(v);
  if (!n) return "";
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)}MB`;
  if (n >= 1024) return `${Math.round(n / 1024)}KB`;
  return `${n}B`;
};

/** 첨부·이미지 주소: 예전 상대경로(/Storage/Notice/...)는 예전 서버로, 그 밖은 그대로 */
const fileUrl = (raw) => {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("/Storage/Notice/")) return LEGACY_NOTICE_ORIGIN + encodeURI(s);
  try {
    const u = new URL(s);
    if ((u.hostname === "localhost" || u.hostname === "127.0.0.1") && u.pathname.includes("/Storage/Notice/")) {
      return LEGACY_NOTICE_ORIGIN + u.pathname;
    }
    return fixNoticeUrl(u.toString());
  } catch {
    return encodeURI(s);
  }
};

/* ------------------------------------------------------------------
 * 공통코드
 * ------------------------------------------------------------------ */
const searchOptionList = ref([]); // 273
const importantList = ref([]); // 272
const topDistList = ref([]); // 253
const useList = ref([]); // 130 사용/사용안함
const noticeTypeList = ref([]); // 275
const brandList = ref([]);
const adminList = ref([]);
const teamList = ref([]);
const scList = ref([]);
const storeList = ref([]);

const noticeTypeName = (code) =>
  noticeTypeList.value.find((o) => String(o.strDCode) === String(code))?.strDName || "";
const brandName = computed(
  () =>
    brandList.value.find((b) => String(b.lngStoreGroup) === groupCd.value)?.strName ||
    user.value.strStoreGroupName ||
    groupCd.value
);

const loadCodes = async () => {
  const pick = async (code) => {
    try {
      const res = await getCommonList(code);
      return res.data.List || [];
    } catch {
      return [];
    }
  };
  const [c273, c272, c253, c130, c275] = await Promise.all([
    pick("273"),
    pick("272"),
    pick("253"),
    pick("130"),
    pick("275"),
  ]);
  // 검색 항목: "선택 안 함(00)"은 빼고 제목을 기본으로. 제목+본문(05)은 공통코드에 없어 화면에서 넣는다
  //   (05 는 usp_VUE_NOT01_001INS_GET_LIST 가 제목 또는 본문으로 찾는다)
  // 유형(04)은 상세 조회의 유형 선택으로 옮겼다
  const opts = c273.filter((o) => !["00", "04", SEARCH_BOTH].includes(o.strDCode));
  const titleIdx = opts.findIndex((o) => o.strDCode === SEARCH_DEFAULT);
  opts.splice(titleIdx + 1, 0, { strDCode: SEARCH_BOTH, strDName: "제목+본문" });
  searchOptionList.value = opts;
  importantList.value = c272;
  topDistList.value = c253;
  useList.value = c130;
  // 코드가 문자열로 와서 1,10,2.. 순서가 되므로 숫자 순서로
  noticeTypeList.value = [...c275].sort((a, b) => Number(a.strDCode) - Number(b.strDCode));
};

/** 글쓰기에 필요한 브랜드·권한·팀·SC·매장 목록 (처음 글쓰기·수정 때 한 번만) */
let initInfoLoaded = false;
const loadInitInfo = async () => {
  if (initInfoLoaded) return;
  const res = await getInitNoticeInfo(groupCd.value);
  brandList.value = res.data.List || [];
  adminList.value = res.data.List2 || [];
  teamList.value = res.data.List3 || [];
  scList.value = res.data.List4 || [];
  storeList.value = res.data.List5 || [];
  initInfoLoaded = true;
};

/* ------------------------------------------------------------------
 * 목록
 * ------------------------------------------------------------------ */
const view = ref("list");
const listRows = ref([]);
const listLoading = ref(false);
const totalCount = ref(0);
const page = ref(1);
// 한 페이지 건수: 새 목록 API 는 화면에 들어가는 줄 수, 기존 API 는 고정 20건
const pageSize = computed(() => (sortedApiOk.value ? fitRows.value : PAGE_SIZE));
const maxPage = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize.value)));
const SEARCH_DEFAULT = "01"; // 제목
const SEARCH_BOTH = "05"; // 제목+본문
const searchOption = ref(SEARCH_DEFAULT);
const searchValue = ref("");
/** 실제로 조회에 쓰인 검색 조건 (입력칸을 바꿔도 페이지 이동은 이 조건으로) */
const appliedSearch = ref(null);

/* 상세 조회 조건 (구분·유형·작성기간) — [조회]를 눌러야 적용 */
const filterOpen = ref(false);
const emptyFilter = () => ({ important: "", noticeType: "", from: "", to: "" });
const filterForm = reactive(emptyFilter());
const appliedFilter = ref(null); // 적용된 조건이 하나도 없으면 null
const QUICK_RANGES = [
  { months: 1, label: "1개월" },
  { months: 3, label: "3개월" },
  { months: 12, label: "1년" },
];
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const setQuickRange = (months) => {
  const to = new Date();
  const from = new Date(to);
  from.setMonth(from.getMonth() - months);
  filterForm.from = ymd(from);
  filterForm.to = ymd(to);
};
const filterChips = computed(() => {
  const f = appliedFilter.value;
  if (!f) return [];
  const chips = [];
  if (f.important) chips.push({ key: "important", label: f.important === "1" ? "중요" : "일반" });
  if (f.noticeType) chips.push({ key: "noticeType", label: noticeTypeName(f.noticeType) || "유형" });
  if (f.from || f.to) chips.push({ key: "period", label: `${f.from || "처음"} ~ ${f.to || "오늘"}` });
  return chips;
});
const removeFilter = (key) => {
  if (key === "period") {
    filterForm.from = "";
    filterForm.to = "";
  } else {
    filterForm[key] = "";
  }
  applyFilterForm();
  page.value = 1;
  loadList();
};
/** 입력한 상세 조건을 적용 값으로 옮긴다. 기간이 거꾸로면 false */
const applyFilterForm = () => {
  if (filterForm.from && filterForm.to && filterForm.from > filterForm.to) return false;
  const f = { ...filterForm };
  appliedFilter.value = f.important || f.noticeType || f.from || f.to ? f : null;
  return true;
};
const clearFilter = () => {
  Object.assign(filterForm, emptyFilter());
  appliedFilter.value = null;
};

const pageNumbers = computed(() => {
  const start = Math.floor((page.value - 1) / 10) * 10 + 1;
  const end = Math.min(maxPage.value, start + 9);
  const arr = [];
  for (let p = start; p <= end; p++) arr.push(p);
  return arr;
});

/** 유형 이름이 긴급이면 빨강 표시 */
const isUrgentType = (name) => String(name || "").includes("긴급");
const isImportantRow = (row) =>
  String(row.strImportantName || "").includes("중요");
const hasFile = (row) => {
  const v = String(row.lngFileDiv ?? "").trim();
  return v !== "" && v !== "0" && v.toUpperCase() !== "N";
};

/* 정렬: 1 상단게시 먼저(기존 순서) / 2 등록순(상단게시 무시, 최신 글 먼저). 마지막 선택을 이 PC 에 기억 */
const SORT_OPTIONS = [
  { value: "1", label: "상단게시 먼저" },
  { value: "2", label: "등록순" },
];
const SORT_KEY = "pnc.notice.sortType";
const sortType = ref(
  (() => {
    try {
      return localStorage.getItem(SORT_KEY) === "2" ? "2" : "1";
    } catch {
      return "1";
    }
  })()
);
const changeSort = (v) => {
  if (sortType.value === v) return;
  sortType.value = v;
  try {
    localStorage.setItem(SORT_KEY, v);
  } catch {
    /* ignore */
  }
  page.value = 1;
  loadList();
};

/* ------------------------------------------------------------------
 * 한 페이지 건수 = 목록 영역 높이에 들어가는 줄 수 (세로 스크롤이 생기지 않게)
 * - 새 목록 API 를 쓸 때만 적용. 기존 API 로 조회하면 프로시저 고정값 20건
 * - 창 크기가 바뀌어 줄 수가 달라지면 1페이지부터 다시 조회
 * ------------------------------------------------------------------ */
const tableWrap = ref(null);
const fitRows = ref(PAGE_SIZE);
const calcFitRows = () => {
  const el = tableWrap.value;
  if (!el || !el.clientHeight) return fitRows.value;
  const head = el.querySelector("thead")?.offsetHeight || 40;
  // 줄 높이 = CSS 의 2.35rem + 아래 테두리 1px (.nt-card--list .nt-table td)
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const row = Math.ceil(rem * 2.35) + 1;
  return Math.min(100, Math.max(5, Math.floor((el.clientHeight - head) / row)));
};
let fitTimer = null;
let fitObserver = null;
const onListResize = () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(() => {
    if (view.value !== "list") return;
    const n = calcFitRows();
    if (n === fitRows.value) return;
    fitRows.value = n;
    if (!sortedApiOk.value) return;
    page.value = 1;
    loadList();
  }, 250);
};
onMounted(() => {
  if (typeof ResizeObserver === "undefined") return;
  fitObserver = new ResizeObserver(onListResize);
  watch(tableWrap, (el, old) => {
    if (old) fitObserver.unobserve(old);
    if (el) fitObserver.observe(el);
  }, { immediate: true });
});
onBeforeUnmount(() => {
  clearTimeout(fitTimer);
  fitObserver?.disconnect();
});

/* 공통 api 모듈은 오류 시 응답을 끝내지 않으므로(빈 Promise) 시간 제한을 둔다. 한 번 실패하면 이번 접속 동안 새 API 를 다시 부르지 않음 */
const sortedApiOk = ref(true);
const withTimeout = (p, ms = 5000) =>
  Promise.race([p, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

/** 정렬 옵션 목록 조회. 새 API·프로시저가 아직 없거나 오류면 기존 목록(상단게시 먼저)으로 */
const loadListRows = async (args) => {
  if (sortedApiOk.value) {
    try {
      const res = await withTimeout(getNoticeListSorted(...args, sortType.value, fitRows.value));
      if (res?.data?.RESULT_CD === "00") return res.data.List || [];
    } catch {
      /* 아래 기존 조회로 */
    }
    sortedApiOk.value = false;
  }
  const old = await getNoticeList2(...args);
  return old.data.List || [];
};

/* 안 읽은 새 공지 N 표시 (2026-12-11)
 * 상단 공지사항 버튼 숫자와 같은 기준(최근 30일, 이 계정이 안 읽은 공지)의 공지 번호를 받아 목록 제목 뒤에 N 을 붙인다.
 * 프로시저가 번호(strUnreadSeqs)를 안 주거나 조회에 실패하면 N 을 안 보인다 */
const unreadSeqs = ref(new Set());
const isUnreadRow = (row) => unreadSeqs.value.has(String(row?.lngSeqID ?? ""));
const loadUnreadSeqs = () => {
  if (!groupCd.value || !user.value.lngSequence) return;
  getNoticeUnreadCount(groupCd.value, String(user.value.lngPosition ?? ""), adminId.value, String(user.value.lngSequence))
    .then((res) => {
      if (res?.data?.RESULT_CD !== "00") return;
      const raw = String(res.data.List?.[0]?.strUnreadSeqs ?? "");
      unreadSeqs.value = new Set(raw.split(",").map((x) => x.trim()).filter(Boolean));
    })
    .catch(() => {});
};
const markSeqRead = (seq) => {
  if (!unreadSeqs.value.has(String(seq))) return;
  const next = new Set(unreadSeqs.value);
  next.delete(String(seq));
  unreadSeqs.value = next;
};

const loadList = async () => {
  loadUnreadSeqs();
  fitRows.value = calcFitRows();
  const so = appliedSearch.value?.option || "00";
  const sv = appliedSearch.value?.value || "";
  listLoading.value = true;
  store.state.loading = true;
  try {
    const args = [groupCd.value, user.value.lngPosition, adminId.value, page.value, so, sv, user.value.strLanguage];
    if (appliedFilter.value) {
      // 상세 조건이 있을 때만 새 API (조건이 없으면 아래 기존 조회 그대로)
      const f = appliedFilter.value;
      const [cnt, list] = await Promise.all([
        withTimeout(getNoticeDocCountFiltered(groupCd.value, user.value.lngPosition, adminId.value, so, sv, f)),
        withTimeout(getNoticeListFiltered(...args, sortType.value, fitRows.value, f)),
      ]);
      if (cnt?.data?.RESULT_CD !== "00" || list?.data?.RESULT_CD !== "00") {
        clearFilter();
        alertMsg("상세 조회를 하지 못했습니다. 서버 반영 전이거나 일시적인 오류입니다.\n상세 조건 없이 다시 조회합니다.");
        return loadList();
      }
      totalCount.value = Number(cnt.data.List?.[0]?.lngDocCnt || 0);
      listRows.value = list.data.List || [];
      return;
    }
    const [cnt, list] = await Promise.all([
      getNoticeDocCount(groupCd.value, user.value.lngPosition, adminId.value, so, sv),
      loadListRows(args),
    ]);
    totalCount.value = Number(cnt.data.List?.[0]?.lngDocCnt || 0);
    listRows.value = list;
  } catch {
    listRows.value = [];
  } finally {
    listLoading.value = false;
    store.state.loading = false;
  }
};

const goPage = (p) => {
  if (p < 1 || p > maxPage.value || p === page.value) return;
  page.value = p;
  loadList();
};

const doSearch = () => {
  if (!applyFilterForm()) {
    alertMsg("작성기간의 시작일이 종료일보다 늦습니다.");
    return;
  }
  const word = searchValue.value.trim();
  if (!word && !appliedFilter.value) {
    alertMsg("검색어를 입력해 주십시오.");
    return;
  }
  // 검색어 없이 상세 조건만으로도 조회할 수 있다
  appliedSearch.value = word ? { option: searchOption.value, value: word } : null;
  filterOpen.value = false; // 조회하면 상세 조건 창을 닫는다 (적용된 조건은 칩으로 보임)
  page.value = 1;
  loadList();
};

const resetSearch = () => {
  searchOption.value = SEARCH_DEFAULT;
  searchValue.value = "";
  appliedSearch.value = null;
  clearFilter();
  page.value = 1;
  loadList();
};

/* ------------------------------------------------------------------
 * 상세
 * ------------------------------------------------------------------ */
const detail = ref(null);
const detailFiles = ref([]);
const detailTargets = ref({ admin: [], team: [], sc: [], store: [] });

const detailBodyHtml = computed(() => {
  const html = String(detail.value?.strBody || "");
  // 예전 이미지 주소(pncoffice.net 절대 주소, /Storage/Notice/ 상대경로)를 API 서버 주소로
  // 작성자 PC 경로(file://) 이미지는 깨진 그림 대신 안내 글로
  return hideLocalImages(fixNoticeHtml(html));
});

const currentIndex = computed(() =>
  listRows.value.findIndex((r) => String(r.lngSeqID) === String(detail.value?.lngSeqID))
);
const prevRow = computed(() =>
  currentIndex.value > 0 ? listRows.value[currentIndex.value - 1] : null
);
const nextRow = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < listRows.value.length - 1
    ? listRows.value[currentIndex.value + 1]
    : null
);

const openDetail = async (seq) => {
  if (!seq) return;
  store.state.loading = true;
  try {
    const res = await getNoticeDocDetail(groupCd.value, user.value.lngPosition, adminId.value, seq);
    const d = res.data.List?.[0];
    if (!d) {
      alertMsg("등록된 글이 없습니다.");
      return;
    }
    detail.value = d;
    detailFiles.value = res.data.List2 || [];
    const checked = (list) => (list || []).filter((r) => String(r.lngCheck) === "1");
    detailTargets.value = {
      admin: checked(res.data.List3).map((r) => r.lngUserAdminID),
      team: checked(res.data.List4).map((r) => r.lngCode),
      sc: checked(res.data.List5).map((r) => r.lngCode),
      store: checked(res.data.List6).map((r) => ({
        lngStoreCode: r.lngStoreCode,
        strName: r.strName,
        strStoreType: r.strStoreType,
      })),
    };
    view.value = "detail";
    window.scrollTo?.(0, 0);
    // 읽음 기록(웹) — 실패해도 화면은 그대로
    setNoticeReadInfo(seq, groupCd.value, user.value.lngPosition, user.value.lngSequence).catch(() => {});
    // 계정 단위 읽음 기록 → 끝나면 상단 공지사항 버튼의 숫자를 다시 세게 알림 (BasicLayout 이 받음)
    setNoticeUserRead(groupCd.value, String(user.value.lngPosition ?? ""), String(seq), String(user.value.lngSequence ?? ""))
      .then(() => {
        markSeqRead(seq);
        window.dispatchEvent(new Event("pnc-notice-read"));
      })
      .catch(() => {});
  } catch {
    alertMsg("공지를 불러오지 못했습니다.", "error");
  } finally {
    store.state.loading = false;
  }
};

const backToList = () => {
  view.value = "list";
  loadList(); // 조회수 반영
};

/* ------------------------------------------------------------------
 * 수정·삭제 권한 + 비밀번호 확인
 * ------------------------------------------------------------------ */
const pwdDialog = reactive({ open: false, mode: "U", value: "" });
const pwdInput = ref(null);
const isMyNotice = () => String(detail.value?.lngWriteUser) === String(user.value.lngSequence);

const openPwd = async (mode) => {
  pwdDialog.mode = mode;
  pwdDialog.value = "";
  pwdDialog.open = true;
  await nextTick();
  pwdInput.value?.focus();
};

const requestEdit = () => {
  if (!isMyNotice()) {
    alertMsg("본인이 작성한 공지만 수정 가능합니다.");
    return;
  }
  openPwd("U");
};

const requestDelete = async () => {
  const isAdmin90 = adminId.value === "90";
  if (!isMyNotice() && !isAdmin90) {
    alertMsg("본인이 작성한 공지만 삭제 가능합니다.");
    return;
  }
  const ok = await Swal.fire({
    title: "공지 삭제",
    text: "[삭제] 하시겠습니까?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!ok.isConfirmed) return;
  if (isAdmin90) {
    doDelete();
  } else {
    openPwd("D");
  }
};

const confirmPassword = () => {
  if (pwdDialog.value !== String(detail.value?.strPassword ?? "")) {
    alertMsg("패스워드가 일치 하지 않습니다.");
    return;
  }
  pwdDialog.open = false;
  if (pwdDialog.mode === "D") doDelete();
  else openEdit();
};

const doDelete = async () => {
  store.state.loading = true;
  try {
    const res = await deleteNoticeDoc(detail.value.lngSeqID);
    if (res.data?.RESULT_CD && res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    await Swal.fire({ title: "안내", text: "공지가 삭제되었습니다.", icon: "success", confirmButtonText: "확인" });
    detail.value = null;
    view.value = "list";
    await loadList();
  } catch {
    alertMsg("삭제 중 오류가 발생했습니다.", "error");
  } finally {
    store.state.loading = false;
  }
};

/* ------------------------------------------------------------------
 * 매장별 확인 현황 (1344 권한 99·90)
 * ------------------------------------------------------------------ */
const readStatus = reactive({ open: false, unreadOnly: false, rows: [], subject: "", excel: false });
const loadReadStatus = async () => {
  store.state.loading = true;
  try {
    const res = await getNoticeReadStatus(detail.value.lngSeqID, groupCd.value, readStatus.unreadOnly ? "1" : "0");
    readStatus.rows = res.data.List || [];
    readStatus.subject = res.data.List2?.[0]?.strSubject || detail.value.strSubject;
  } catch {
    readStatus.rows = [];
  } finally {
    store.state.loading = false;
  }
};
const openReadStatus = () => {
  readStatus.open = true;
  readStatus.unreadOnly = false;
  loadReadStatus();
};

/* ------------------------------------------------------------------
 * 등록·수정
 * ------------------------------------------------------------------ */
const newForm = () => ({
  saveType: "I",
  noticeSeq: "0",
  writer: user.value.strChargerName || "",
  subject: "",
  noticeType: "1",
  password: "",
  allStore: false,
  important: "2",
  topDist: "2",
  posDown: "2",
  appPush: "2",
  popup: "2",
  popupFrom: todayStr(),
  popupTo: todayStr(7),
  allInform: "2",
  informFrom: todayStr(),
  informTo: todayStr(7),
  reAlarm: "2",
  reAlarmFrom: todayStr(),
  reAlarmTo: todayStr(7),
  reserve: false,
  reserveDate: todayStr(),
  reserveHour: "9",
  files: [], // { key, name, size, isNew, file?, seqNo?, path? }
});

const form = reactive(newForm());

/* 공지 비밀번호 입력란 (2026-12-11)
 * type="password" 로 두면 브라우저가 로그인 비밀번호로 보고 "비밀번호를 저장하시겠습니까?" 를 띄운다.
 * 그래서 일반 입력란으로 두고 글자만 가린다(CSS). 일반 입력란은 한글이 들어갈 수 있어 영문·숫자·기호 외에는 지운다. */
const secretHint = reactive({ form: false, dialog: false });
const stripSecret = (v) => String(v ?? "").replace(/[^\x21-\x7E]/g, "");
/** 사용자가 입력한 경우에만 정리한다 (불러온 기존 비밀번호는 건드리지 않음). 한글 조합 중에는 기다렸다가 조합이 끝나면 지운다 */
const onSecretInput = (e, target, key, hintKey) => {
  if (e.isComposing) return;
  const v = String(e.target.value ?? "");
  const c = stripSecret(v);
  if (c !== v) {
    target[key] = c;
    e.target.value = c;
    secretHint[hintKey] = true;
  } else if (!v) secretHint[hintKey] = false;
};
const removedFileSeqs = ref([]);
const editorInitial = ref("");
const editorBody = ref("");
const editorKey = ref(0);
const fileInput = ref(null);
const dirty = ref(false);
let watchReady = false;

const adminCodes = ref([]);
const teamCodes = ref([]);
const scCodes = ref([]);
const selectedStores = ref([]);

watch(
  () => [JSON.stringify(form), adminCodes.value, teamCodes.value, scCodes.value, selectedStores.value],
  () => {
    if (watchReady) dirty.value = true;
  },
  { deep: true }
);

const onEditorData = (html) => {
  if (watchReady && html !== editorBody.value) dirty.value = true;
  editorBody.value = html;
};

const startEditing = async (values, targets, body) => {
  watchReady = false;
  Object.assign(form, newForm(), values);
  adminCodes.value = targets.admin;
  teamCodes.value = targets.team;
  scCodes.value = targets.sc;
  selectedStores.value = targets.store;
  removedFileSeqs.value = [];
  editorInitial.value = body;
  editorBody.value = body;
  editorKey.value += 1;
  view.value = "edit";
  window.scrollTo?.(0, 0);
  await nextTick();
  setTimeout(() => {
    dirty.value = false;
    watchReady = true;
  }, 300);
};

const openWrite = async () => {
  store.state.loading = true;
  try {
    await loadInitInfo();
  } catch {
    alertMsg("글쓰기 정보를 불러오지 못했습니다.", "error");
    return;
  } finally {
    store.state.loading = false;
  }
  startEditing({}, { admin: [], team: [], sc: [], store: [] }, "");
};

const openEdit = async () => {
  store.state.loading = true;
  try {
    await loadInitInfo();
  } catch {
    alertMsg("수정 정보를 불러오지 못했습니다.", "error");
    return;
  } finally {
    store.state.loading = false;
  }
  const d = detail.value;
  const rsv = String(d.dtmReserve || "").replace(/[^0-9]/g, "");
  startEditing(
    {
      saveType: "U",
      noticeSeq: String(d.lngSeqID),
      writer: d.strWriter || "",
      subject: d.strSubject || "",
      noticeType: String(d.lngNoticeType || "1"),
      password: d.strPassword || "",
      important: d.strImportant || "2",
      topDist: d.strTopDist || "2",
      posDown: d.strPosDown || "2",
      appPush: String(d.lngAppPush || "2"),
      popup: d.strPopupNotice || "2",
      popupFrom: toDateInput(d.dtmPopupFromDate) || todayStr(),
      popupTo: toDateInput(d.dtmPopupToDate) || todayStr(7),
      allInform: d.strAllInform || "2",
      informFrom: toDateInput(d.dtmInformFromDate) || todayStr(),
      informTo: toDateInput(d.dtmInformToDate) || todayStr(7),
      reAlarm: d.strReAlarm || "2",
      reAlarmFrom: toDateInput(d.dtmReAlarmFromDate) || todayStr(),
      reAlarmTo: toDateInput(d.dtmReAlarmToDate) || todayStr(7),
      reserve: String(d.lngReserve) === "1",
      reserveDate: rsv.length >= 8 ? toDateInput(rsv) : todayStr(),
      reserveHour: rsv.length >= 10 ? String(Number(rsv.slice(8, 10))) : "9",
      files: detailFiles.value.map((f) => ({
        key: `old-${f.lngSeqNo}`,
        name: f.strFileName,
        size: f.lngFileSize,
        isNew: false,
        seqNo: f.lngSeqNo,
        path: f.strFilePath,
      })),
    },
    {
      admin: [...detailTargets.value.admin],
      team: [...detailTargets.value.team],
      sc: [...detailTargets.value.sc],
      store: detailTargets.value.store.map((s) => ({ ...s })),
    },
    // 수정 화면에서도 예전 이미지가 보이도록 주소를 바꿔서 넣는다 (저장하면 바뀐 주소로 저장됨)
    fixNoticeHtml(d.strBody || "")
  );
};

const confirmLeave = async () => {
  if (!dirty.value) return true;
  const r = await Swal.fire({
    title: "안내",
    text: "이동하면 수정한 내용이 초기화됩니다. 이동할까요?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "이동",
    cancelButtonText: "계속 수정",
  });
  return r.isConfirmed;
};

const cancelEdit = async () => {
  if (!(await confirmLeave())) return;
  watchReady = false;
  if (form.saveType === "U" && detail.value) {
    view.value = "detail";
  } else {
    view.value = "list";
    loadList();
  }
};

/** 모바일 앱 알림과 예약공지는 같이 쓸 수 없음 (기존 규칙) */
const onPushChange = () => {
  if (form.appPush === "1" && form.reserve) {
    form.appPush = "2";
    alertMsg("예약 공지 사용 시에는 모바일웹 알림 기능을 사용할 수 없습니다.");
  }
};
const onReserveChange = () => {
  if (form.reserve && form.appPush === "1") {
    form.reserve = false;
    alertMsg("모바일웹 알림 기능 사용 시 예약 기능은 사용할 수 없습니다.");
  }
};

/* ----- 본문 이미지: Base64 대신 API 서버에 올리고 주소만 본문에 ----- */
const IMAGE_EXT = ["jpg", "jpeg", "png", "gif", "webp", "bmp"];
const uploadBodyImage = async (file) => {
  const ext = (String(file?.name || "").split(".").pop() || "").toLowerCase();
  if (!IMAGE_EXT.includes(ext)) {
    alertMsg("이미지 파일(jpg, png, gif, webp, bmp)만 넣을 수 있습니다.");
    throw new Error("이미지 형식 아님");
  }
  if (file.size >= MAX_FILE_BYTES) {
    alertMsg("10MB 이상 이미지는 넣을 수 없습니다.");
    throw new Error("이미지 크기 초과");
  }
  const year = new Date().getFullYear();
  // 원래 이름은 한글·공백이 섞여 주소가 깨질 수 있어 영문 고유 이름으로 저장
  const saveName = `img_${v4()}.${ext}`;
  const fd = new FormData();
  fd.append("groupCd", groupCd.value);
  fd.append("file0", file, saveName);
  try {
    await uploadNoticeFile(fd);
  } catch (err) {
    alertMsg(`이미지를 올리지 못했습니다.\n${err?.response?.data || err?.message || ""}`, "error");
    throw err;
  }
  return `${NEW_NOTICE_ORIGIN}/Storage/Notice/${year}/${groupCd.value}/${saveName}`;
};

/* ----- 첨부 ----- */
const onFilePicked = (e) => {
  const picked = Array.from(e.target.files || []);
  e.target.value = "";
  for (const f of picked) {
    if (form.files.length >= MAX_FILES) {
      alertMsg("첨부할 수 있는 파일 수가 초과 되었습니다.");
      break;
    }
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (BLOCKED_EXT.includes(ext)) {
      alertMsg(`${f.name}\n첨부할 수 없는 파일 형식입니다.`);
      continue;
    }
    if (f.size >= MAX_FILE_BYTES) {
      alertMsg(`${f.name}\n10MB 이상 파일은 첨부할 수 없습니다.`);
      continue;
    }
    form.files.push({ key: `new-${v4()}`, name: f.name, size: f.size, isNew: true, file: f });
  }
};
const removeFile = (i) => {
  const f = form.files[i];
  if (!f.isNew && f.seqNo != null) removedFileSeqs.value.push(f.seqNo);
  form.files.splice(i, 1);
};

/* ----- 공지 대상 선택 ----- */
const target = reactive({ open: "" });
const initAct = reactive({ admin: false, team: false, sc: false });
const clearAct = reactive({ admin: false, team: false, sc: false, storeLeft: false, storeRight: false });
const adminUsers = ref([]);
const teamUsers = ref([]);
const scUsers = ref([]);
const storeSearch = ref("");
const storeLeftChecked = ref([]);
const storeRightChecked = ref([]);

const targetButtons = computed(() => [
  { key: "admin", label: "권한별", count: adminCodes.value.length },
  { key: "team", label: "팀별", count: teamCodes.value.length },
  { key: "sc", label: "SC별", count: scCodes.value.length },
  { key: "store", label: "매장별", count: selectedStores.value.length },
]);

const openTarget = (key) => {
  target.open = key;
  if (key === "admin") adminUsers.value = [];
  if (key === "team") teamUsers.value = [];
  if (key === "sc") scUsers.value = [];
  if (key === "store") {
    storeSearch.value = "";
    storeLeftChecked.value = [];
    storeRightChecked.value = [];
  }
  // 기존 선택값 체크는 그리드가 준비됐을 때(@gridReady) 한다. 시간 지연으로 하면 그리드가 늦게 그려질 때 오류가 난다
};

const showAdminUsers = async () => {
  if (!adminCodes.value.length) {
    adminUsers.value = [];
    return;
  }
  try {
    store.state.loading = true;
    const res = await getAdminUserList(groupCd.value, adminCodes.value.join("|"));
    adminUsers.value = res.data.List || [];
  } catch {
    adminUsers.value = [];
  } finally {
    store.state.loading = false;
  }
};
const showTeamUsers = async () => {
  if (!teamCodes.value.length) {
    teamUsers.value = [];
    return;
  }
  try {
    store.state.loading = true;
    const res = await getTeamUserList(groupCd.value, teamCodes.value.join("|"));
    teamUsers.value = res.data.List || [];
  } catch {
    teamUsers.value = [];
  } finally {
    store.state.loading = false;
  }
};
const showScUsers = async () => {
  if (!scCodes.value.length) {
    scUsers.value = [];
    return;
  }
  try {
    store.state.loading = true;
    const res = await getSCUserList(groupCd.value, scCodes.value.join("|"));
    scUsers.value = res.data.List || [];
  } catch {
    scUsers.value = [];
  } finally {
    store.state.loading = false;
  }
};
const clearAdmin = () => {
  adminCodes.value = [];
  adminUsers.value = [];
  clearAct.admin = !clearAct.admin;
};
const clearTeam = () => {
  teamCodes.value = [];
  teamUsers.value = [];
  clearAct.team = !clearAct.team;
};
const clearSc = () => {
  scCodes.value = [];
  scUsers.value = [];
  clearAct.sc = !clearAct.sc;
};

const addStores = () => {
  if (!storeLeftChecked.value.length) return;
  const have = new Set(selectedStores.value.map((s) => String(s.lngStoreCode)));
  const dup = [];
  const add = [];
  for (const s of storeLeftChecked.value) {
    if (have.has(String(s.lngStoreCode))) dup.push(`${s.lngStoreCode}|${s.strName}`);
    else {
      have.add(String(s.lngStoreCode));
      add.push({ lngStoreCode: s.lngStoreCode, strName: s.strName, strStoreType: s.strStoreType });
    }
  }
  selectedStores.value = [...selectedStores.value, ...add];
  storeLeftChecked.value = [];
  clearAct.storeLeft = !clearAct.storeLeft;
  if (dup.length) alertMsg(`${dup.join(", ")} 은(는) 중복입니다.`);
};
const removeStores = async () => {
  if (!storeRightChecked.value.length) return;
  const del = new Set(storeRightChecked.value.map((s) => String(s.lngStoreCode)));
  selectedStores.value = selectedStores.value.filter((s) => !del.has(String(s.lngStoreCode)));
  storeRightChecked.value = [];
  await nextTick();
  clearAct.storeRight = !clearAct.storeRight;
};

/* ----- 저장 ----- */
const bodyHasContent = (html) => {
  const s = String(html || "");
  if (/<img\b/i.test(s)) return true;
  const text = s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  return text.length > 0;
};

const validate = () => {
  if (!form.writer.trim()) return "작성자를 입력해 주십시오.";
  if (editorBody.value.length < 10 || !bodyHasContent(editorBody.value))
    return "공지 내용을 정확히 입력해 주십시오.";
  if (form.popup === "1" && (!form.popupFrom || !form.popupTo))
    return "팝업 공지 기간을 등록 해 주십시오.";
  if (form.popup === "1" && form.popupFrom > form.popupTo)
    return "팝업 공지 기간의 시작일이 종료일보다 늦습니다.";
  if (!isGroup9999.value && form.reserve && (!form.reserveDate || form.reserveHour === ""))
    return "예약공지 일시를 등록 해 주십시오.";
  if (String(form.password).length < 4) return "비밀번호는 4자리 이상 입력해 주십시오.";
  if (!form.subject.trim()) return "제목을 입력해 주십시오.";
  return "";
};

const uploadNewFiles = async (seq, startSeqNo) => {
  const newFiles = form.files.filter((f) => f.isNew);
  if (!newFiles.length) return;
  const year = new Date().getFullYear();
  const basePath = `${NEW_NOTICE_ORIGIN}/Storage/Notice/${year}/${groupCd.value}/`;
  const fd = new FormData();
  fd.append("groupCd", groupCd.value);
  const seqNos = [];
  const paths = [];
  const names = [];
  const sizes = [];
  newFiles.forEach((f, i) => {
    const prefix = `${v4()}_`;
    fd.append(`file${i}`, f.file, prefix + f.name);
    seqNos.push(startSeqNo + i);
    paths.push(basePath + prefix);
    names.push(f.name);
    sizes.push(f.size);
  });
  await uploadNoticeFile(fd); // 실패하면 예외 → DB 기록 안 함
  const res = await saveNoticeFileInsert(
    groupCd.value,
    seq,
    seqNos.join("​"),
    paths.join("​"),
    names.join("​"),
    sizes.join("​")
  );
  if (res.data?.RESULT_CD && res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
};

const saveNotice = async () => {
  const msg = validate();
  if (msg) {
    alertMsg(msg);
    return;
  }
  // Word·Outlook 에서 복사해 붙여넣은 이미지는 파일이 올라가지 않고 내 PC 경로만 남는다 → 저장 전에 알림
  const localImgCnt = countLocalImages(editorBody.value);
  if (localImgCnt > 0) {
    const r = await Swal.fire({
      title: "안내",
      text:
        `본문에 서버에 올라가지 않은 이미지가 ${localImgCnt}개 있습니다.\n` +
        "이 이미지는 다른 사람 화면에 보이지 않습니다.\n" +
        "해당 이미지를 지우고 이미지 파일을 직접 넣어 주세요.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "계속 수정",
      cancelButtonText: "그대로 저장",
    });
    if (r.dismiss !== Swal.DismissReason.cancel) return;
  }
  const noTarget =
    !form.allStore &&
    !adminCodes.value.length &&
    !teamCodes.value.length &&
    !scCodes.value.length &&
    !selectedStores.value.length;
  if (noTarget) {
    const r = await Swal.fire({
      title: "안내",
      text: "공지 대상이 선택되지 않았습니다. 이대로 저장하면 공지를 받는 계정이 없습니다. 저장할까요?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "저장",
      cancelButtonText: "대상 선택",
    });
    if (!r.isConfirmed) return;
  }

  store.state.loading = true;
  let savedSeq = "";
  try {
    const res = await saveNoticeDocReserve({
      WRITER: form.writer.trim(),
      GROUP_CD: groupCd.value,
      ALLSTORE: form.allStore ? "1" : "0",
      ADMINLIST: form.allStore ? "" : adminCodes.value.join(";"),
      TEAMLIST: form.allStore ? "" : teamCodes.value.join(";"),
      SCLIST: form.allStore ? "" : scCodes.value.join(";"),
      STORELIST: form.allStore ? "" : selectedStores.value.map((s) => s.lngStoreCode).join(";"),
      IMPORTANT: form.important,
      TOP_DIST: form.topDist,
      POS_DOWN: form.posDown,
      APP_PUSH: form.appPush,
      P_NOTICE: form.popup,
      P_FDATE: toYmd(form.popupFrom),
      P_TDATE: toYmd(form.popupTo),
      ALL_INFORM: form.allInform,
      INFORMF_DATE: toYmd(form.informFrom),
      INFORMT_DATE: toYmd(form.informTo),
      REALARM: form.reAlarm,
      REALARMF_DATE: toYmd(form.reAlarmFrom),
      REALARMT_DATE: toYmd(form.reAlarmTo),
      PASSWORD: form.password,
      NOTICE_TYPE: form.noticeType,
      SUBJECT: form.subject.trim(),
      BODY: editorBody.value,
      SEQUENCE: String(user.value.lngSequence ?? ""),
      RESERVE: !isGroup9999.value && form.reserve ? "1" : "0",
      RESERVE_DT: toYmd(form.reserveDate),
      RESERVE_TIME: String(form.reserveHour),
      FILE_COUNT: String(form.files.length),
      SAVETYPE: form.saveType,
      NOTICE_SEQ: form.noticeSeq,
    });
    if (res.data?.RESULT_CD !== "00") throw new Error(res.data?.RESULT_NM || "저장 실패");
    savedSeq = String(res.data.List?.[0]?.lngSeqID || form.noticeSeq || "");
    if (!savedSeq || savedSeq === "0") throw new Error("공지 번호를 받지 못했습니다.");
  } catch (err) {
    store.state.loading = false;
    alertMsg(`저장 중 오류가 발생했습니다.\n${err?.message || ""}`, "error");
    return;
  }

  // 첨부: 지운 파일 → DB 에서 삭제, 새 파일 → 업로드 후 등록
  let fileError = "";
  try {
    if (form.saveType === "U" && removedFileSeqs.value.length) {
      await deleteNoticeFiles(groupCd.value, savedSeq, removedFileSeqs.value.join("​"));
    }
    const keptMax = form.files
      .filter((f) => !f.isNew)
      .reduce((m, f) => Math.max(m, Number(f.seqNo) || 0), 0);
    const removedMax = removedFileSeqs.value.reduce((m, s) => Math.max(m, Number(s) || 0), 0);
    await uploadNewFiles(savedSeq, Math.max(keptMax, removedMax) + 1);
  } catch (err) {
    fileError = err?.response?.data || err?.message || "";
  } finally {
    store.state.loading = false;
  }

  watchReady = false;
  dirty.value = false;
  await Swal.fire({
    title: fileError ? "확인 필요" : "안내",
    text: fileError
      ? `공지는 저장되었지만 첨부파일 처리 중 오류가 발생했습니다.\n${fileError}`
      : form.saveType === "I"
      ? "공지가 정상 등록 되었습니다."
      : "공지가 정상 수정 되었습니다.",
    icon: fileError ? "warning" : "success",
    confirmButtonText: "확인",
  });
  if (form.saveType === "I") {
    appliedSearch.value = null;
    searchOption.value = SEARCH_DEFAULT;
    searchValue.value = "";
    clearFilter();
    page.value = 1;
  }
  await loadList();
  await openDetail(savedSeq);
};

/* ------------------------------------------------------------------
 * 시작
 * ------------------------------------------------------------------ */
/** 대시보드 로그인 팝업공지 [자세히 보기] 로 넘어온 공지 번호 (탭 이동이라 sessionStorage 로 받는다) */
const OPEN_SEQ_KEY = "pnc.notice.openSeq";
const takeOpenSeq = () => {
  let seq = route?.query?.seq ? String(route.query.seq) : "";
  try {
    const s = sessionStorage.getItem(OPEN_SEQ_KEY);
    if (s) {
      sessionStorage.removeItem(OPEN_SEQ_KEY);
      seq = s;
    }
  } catch {
    /* sessionStorage 사용 불가 */
  }
  return seq;
};
const hasOpenSeq = () => {
  try {
    return !!sessionStorage.getItem(OPEN_SEQ_KEY);
  } catch {
    return false;
  }
};

/* ------------------------------------------------------------------
 * 브라우저 뒤로가기 → 목록 (2026-12-11)
 * 상세·글쓰기 화면으로 들어갈 때 주소에 nv=1 을 붙여 방문 기록을 하나 만든다.
 * 뒤로가기를 누르면 nv 가 빠지므로 그때 목록으로 돌아간다. 탭 번호(index)는 그대로라 화면이 다시 만들어지지 않는다.
 * ------------------------------------------------------------------ */
const myTabIndex = route.query?.index; // 이 화면이 열린 탭 번호 (같은 화면 탭이 여러 개일 수 있음)
const isMyRoute = (q) => !!myTabIndex && q?.index === myTabIndex;
let skipNextPop = false; // 화면 안 버튼으로 목록에 갈 때 우리가 직접 뒤로 보낸 경우
const pushSubView = () => {
  if (!isMyRoute(route.query) || route.query.nv) return;
  router.push({ path: route.path, query: { ...route.query, nv: "1" } }).catch(() => {});
};
watch(view, (now, before) => {
  if (before === "list" && now !== "list") {
    pushSubView();
  } else if (before !== "list" && now === "list" && isMyRoute(route.query) && route.query.nv) {
    // [목록]·삭제·취소 등으로 목록에 온 경우: 만들어 둔 방문 기록을 지운다
    skipNextPop = true;
    router.back();
  }
});
watch(
  () => ({ index: route.query?.index, nv: route.query?.nv }),
  async (now, before) => {
    // 같은 탭 안에서 nv 가 빠진 경우만 뒤로가기로 본다 (탭을 옮긴 경우는 제외)
    if (!(isMyRoute(before) && isMyRoute(now) && before.nv && !now.nv)) return;
    if (skipNextPop) {
      skipNextPop = false;
      return;
    }
    if (hasOpenSeq()) return; // 팝업공지 [자세히 보기]로 온 경우: 목록으로 돌리지 않고 아래 onNoticeOpen 이 그 공지를 연다
    if (view.value === "list") return;
    if (view.value === "edit" && !(await confirmLeave())) {
      pushSubView(); // [계속 수정]: 방문 기록을 다시 만들고 그대로 둔다
      return;
    }
    watchReady = false;
    view.value = "list";
    loadList();
  }
);

let mountedOnce = false;
let isActiveTab = true; // 이 공지 탭이 지금 보이는 탭인지
/** 공지 화면이 이미 보이는 상태에서 팝업공지 [자세히 보기]를 누른 경우 (탭 이동이 없어 onActivated 가 오지 않음) */
const onNoticeOpen = () => {
  setTimeout(async () => {
    if (!mountedOnce || !isActiveTab || !hasOpenSeq()) return; // 다른 탭이면 onActivated·onMounted 가 처리
    if (view.value === "edit" && !(await confirmLeave())) {
      takeOpenSeq();
      return;
    }
    const seq = takeOpenSeq();
    if (!seq) return;
    await openDetail(seq);
    nextTick(pushSubView);
  }, 300);
};
onMounted(() => window.addEventListener("pnc-notice-open", onNoticeOpen));
onBeforeUnmount(() => window.removeEventListener("pnc-notice-open", onNoticeOpen));
onDeactivated(() => {
  isActiveTab = false;
});
onMounted(async () => {
  await loadCodes();
  await loadList();
  mountedOnce = true;
  const seq = takeOpenSeq();
  if (seq) openDetail(seq);
});
// 탭이 이미 열려 있는 상태(keep-alive)에서 다시 들어온 경우
onActivated(() => {
  isActiveTab = true;
  if (!mountedOnce) return;
  // 다른 탭에 다녀오면 주소에서 nv 가 빠져 있다 → 상세·글쓰기 중이면 다시 붙여 뒤로가기가 목록으로 가게
  if (view.value !== "list") nextTick(pushSubView);
  const seq = takeOpenSeq();
  if (seq) openDetail(seq);
});
</script>

<style scoped>
.nt-page {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding-top: 1.5rem;
  padding-right: 1.25rem;
  padding-bottom: 1.5rem;
  color: #0f172a;
}
.nt-card {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
  padding: 1.25rem 1.5rem 1.5rem;
}
.nt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.nt-head-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.nt-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.375rem;
  font-weight: 700;
}
.nt-title-bar {
  width: 4px;
  height: 1.35rem;
  border-radius: 2px;
  background: #2563eb;
}
.nt-count {
  margin-left: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #64748b;
}
.nt-muted {
  color: #64748b;
  font-weight: 400;
}
.nt-ellipsis {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 버튼: 공통 .button.* / .pnc-sub-btn 사용 (style.css) */
.nt-ico {
  width: 1.05rem;
  height: 1.05rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.nt-ico--clip {
  color: #64748b;
  vertical-align: middle;
}
.nt-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.4rem;
  color: #64748b;
}
.nt-icon-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

/* 입력 */
/* 글자를 가리는 일반 입력란 (공지 비밀번호) */
.nt-input--secret {
  -webkit-text-security: disc;
}
.nt-secret-hint {
  margin-left: 0.5rem;
  color: #c2410c;
  font-size: 0.75rem;
}
.nt-input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 2.25rem;
  padding: 0 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.4rem;
  background: #fff;
  font-size: 0.9rem;
}
.nt-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}
.nt-input:disabled {
  background: #f1f5f9;
  color: #64748b;
}
.nt-input--sm {
  height: 2rem;
  max-width: 14rem;
}

/* 검색 */
.nt-search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.6rem;
}
.nt-search-select {
  width: 8.5rem;
}
.nt-search-input {
  flex: 1 1 16rem;
  max-width: 24rem;
}
/* 정렬 선택 (상단게시 먼저 / 등록순) */
/* 공통 상단 버튼(.button)과 같은 크기·모양: 높이 34px, 14px 굵게, 둥근 모양, 옅은 그림자. 고른 쪽만 주황 */
.nt-seg {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  height: 34px;
  margin-left: auto;
  padding: 3px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 2px 4px rgba(11, 92, 173, 0.12);
}
.nt-seg-btn {
  height: 100%;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.2px;
  color: #0b5cad;
  white-space: nowrap;
  transition: background-color 0.15s, color 0.15s;
}
.nt-seg-btn:hover:not(.is-on) {
  background: #eff6ff;
}
.nt-sort-warn {
  font-size: 0.8rem;
  color: #b45309;
}
.nt-seg-btn.is-on {
  background: #f97316;
  color: #fff;
}
/* 상세 조회: 펼침 버튼, 조건 줄, 적용된 조건 칩 */
.nt-detail-toggle {
  position: relative;
}
.nt-detail-caret {
  transition: transform 0.15s;
}
.nt-detail-toggle.is-open .nt-detail-caret {
  transform: rotate(180deg);
}
.nt-detail-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f97316;
}
/* 검색 줄 아래에 겹쳐서 띄운다 → 펼쳐도 목록 높이·줄 수가 바뀌지 않는다 */
.nt-detail {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  padding: 0.75rem;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 0.6rem;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
}
.nt-detail-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}
.nt-detail-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
}
.nt-detail-select {
  width: 8.5rem;
}
.nt-detail-date {
  width: 9.5rem;
}
.nt-detail-tilde {
  color: #64748b;
}
.nt-quick {
  height: 2rem;
  padding: 0 0.65rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  font-size: 0.8rem;
  color: #334155;
  white-space: nowrap;
}
.nt-quick:hover {
  border-color: #f97316;
  color: #c2410c;
}
.nt-fchip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  height: 1.6rem;
  padding: 0 0.35rem 0 0.6rem;
  border-radius: 999px;
  background: #ffedd5;
  color: #c2410c;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}
.nt-fchip button {
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 50%;
  font-size: 0.65rem;
  line-height: 1;
  color: #c2410c;
}
.nt-fchip button:hover {
  background: #fdba74;
  color: #7c2d12;
}

/* 목록 표 */
.nt-table-wrap {
  border: 1px solid #e2e8f0;
  border-radius: 0.6rem;
  overflow-x: auto;
}
/* 목록: 한 화면 안에 들어오게 카드 높이를 창 높이에 맞추고, 표만 안에서 스크롤 (페이지 번호는 항상 보임) */
.nt-card--list {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 10.5rem);
  min-height: 24rem;
  padding: 1rem 1.25rem 0.75rem;
}
.nt-card--list .nt-head {
  margin-bottom: 0.6rem;
}
.nt-card--list .nt-search {
  margin-bottom: 0.6rem;
  padding: 0.5rem 0.75rem;
}
.nt-card--list .nt-table-wrap {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.nt-card--list .nt-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
}
.nt-card--list .nt-table td {
  height: 2.35rem;
}
.nt-card--list .nt-pager {
  margin-top: 0.6rem;
}
.nt-table {
  width: 100%;
  min-width: 44rem;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.nt-table th {
  height: 2.5rem;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  border-bottom: 1px solid #e2e8f0;
  text-align: center;
  vertical-align: middle;
}
.nt-table td {
  height: 2.75rem;
  padding: 0 0.5rem;
  border-bottom: 1px solid #f1f5f9;
  text-align: center;
  color: #334155;
  vertical-align: middle;
}
.nt-table th.text-left,
.nt-table td.text-left {
  text-align: left;
}
.nt-table tbody tr {
  cursor: pointer;
}
.nt-table tbody tr:hover td {
  background: #fff7ed;
}
.nt-table tbody tr.is-important td {
  background: #fffdf5;
}
.nt-table tbody tr.is-important:hover td {
  background: #fff7ed;
}
.nt-subject {
  overflow: hidden;
}
.nt-subject-text {
  display: flex;
  align-items: center;
  min-width: 0;
  white-space: nowrap;
  color: #0f172a;
  font-weight: 500;
}
/* 제목이 길면 제목만 줄이고, 뒤의 N 표시는 남긴다 */
.nt-subject-title {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nt-table tr.is-important .nt-subject-text {
  font-weight: 700;
}
.nt-empty {
  height: 8rem !important;
  color: #94a3b8 !important;
  cursor: default;
}

/* 배지 */
.nt-badge {
  display: inline-flex;
  align-items: center;
  height: 1.4rem;
  padding: 0 0.5rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}
/* 빨강은 유형 "긴급" 에만 쓴다. 중요는 주황 계열 */
.nt-badge--important {
  background: #fff7ed;
  color: #ea580c;
}
.nt-badge--type {
  background: #eef2ff;
  color: #3730a3;
}
.nt-badge--type.nt-badge--urgent {
  background: #fee2e2;
  color: #b91c1c;
}
/* 안 읽은 새 공지: 제목 굵게 + 제목 뒤 빨간 N */
.nt-table tbody tr.is-unread .nt-subject-text {
  font-weight: 700;
}
.nt-new {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1rem;
  height: 1rem;
  margin-left: 0.3rem;
  border-radius: 9999px;
  background: #ef4444;
  color: #fff;
  font-size: 0.625rem;
  font-weight: 700;
  line-height: 1;
}
.nt-badge--top {
  flex: 0 0 auto;
  margin-right: 0.3rem;
  background: #e2e8f0;
  color: #334155;
  vertical-align: 1px;
}
.nt-badge--new {
  margin-left: 0.35rem;
  background: #ecfccb;
  color: #3f6212;
}

/* 페이지 */
.nt-pager {
  display: flex;
  justify-content: center;
  gap: 0.25rem;
  margin-top: 1rem;
}
.nt-page-btn {
  min-width: 2.1rem;
  height: 2.1rem;
  padding: 0 0.4rem;
  border-radius: 0.4rem;
  font-size: 0.875rem;
  color: #334155;
}
.nt-page-btn:hover:not(:disabled) {
  background: #f1f5f9;
}
.nt-page-btn:disabled {
  color: #cbd5e1;
  cursor: not-allowed;
}
.nt-page-btn.is-current,
.nt-page-btn.is-current:hover:not(:disabled) {
  background: #f97316;
  color: #fff;
  font-weight: 700;
}

/* 상세 */
.nt-article {
  max-width: 64rem;
}
.nt-article-badges {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  margin-bottom: 0.5rem;
}
.nt-article-title {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.4;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.nt-article-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.875rem;
  color: #64748b;
}
.nt-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #cbd5e1;
}
.nt-article-body {
  min-height: 12rem;
  padding: 1.5rem 0;
  line-height: 1.75;
  font-size: 0.95rem;
  overflow-x: auto;
  overflow-wrap: anywhere;
}
.nt-article-body :deep(img) {
  max-width: 100%;
  height: auto;
}
.nt-article-body :deep(table) {
  border-collapse: collapse;
}
.nt-article-body :deep(td),
.nt-article-body :deep(th) {
  border: 1px solid #cbd5e1;
  padding: 0.25rem 0.5rem;
}
.nt-files {
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.6rem;
}
.nt-files-title {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: #334155;
}
.nt-file-list {
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.nt-file-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}
.nt-file-list a {
  color: #1d4ed8;
  text-decoration: underline;
  text-underline-offset: 2px;
  overflow-wrap: anywhere;
}
.nt-file-list--edit li {
  justify-content: space-between;
  padding: 0.35rem 0.6rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.4rem;
}
.nt-file-list--edit li > .nt-ellipsis {
  flex: 1 1 auto;
}
.nt-prevnext {
  margin-top: 1.25rem;
  border-top: 1px solid #e2e8f0;
}
.nt-prevnext button {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  min-width: 0;
  height: 2.75rem;
  padding: 0 0.5rem;
  border-bottom: 1px solid #f1f5f9;
  text-align: left;
  font-size: 0.9rem;
}
.nt-prevnext button:hover:not(:disabled) {
  background: #fff7ed;
}
.nt-prevnext button:disabled {
  color: #94a3b8;
  cursor: default;
}
.nt-prevnext-label {
  flex: none;
  width: 3.5rem;
  color: #64748b;
  font-weight: 600;
}

/* 등록·수정 폼 */
.nt-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.nt-sec {
  flex: none;
  border: 1px solid #e2e8f0;
  border-radius: 0.6rem;
}
.nt-sec > *:not(.nt-sec-title) {
  margin-left: 1.1rem;
  margin-right: 1.1rem;
}
.nt-sec-title + * {
  margin-top: 0.9rem;
}
.nt-sec > *:last-child {
  margin-bottom: 1rem;
}
/* 구역 제목: 옅은 띠 + 구역마다 다른 색 아이콘 */
.nt-sec-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.1rem;
  border-bottom: 1px solid #e2e8f0;
  border-radius: 0.6rem 0.6rem 0 0;
  background: #f8fafc;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
}
.nt-sec-title-main {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}
.nt-sec-ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 0.45rem;
  flex: none;
}
.nt-sec-ico--info {
  background: #e0e7ff;
  color: #4338ca;
}
.nt-sec-ico--target {
  background: #dcfce7;
  color: #15803d;
}
.nt-sec-ico--setting {
  background: #ffedd5;
  color: #c2410c;
}
.nt-sec-ico--body {
  background: #f3e8ff;
  color: #7e22ce;
}
.nt-sec-ico--file {
  background: #e2e8f0;
  color: #475569;
}
/* '사용'으로 켠 항목은 주황으로 표시 */
.nt-input.is-on {
  border-color: #f97316;
  background: #fff7ed;
  color: #9a3412;
  font-weight: 600;
}
/* 등록·수정: 카드를 창 높이에 맞추고 제목·버튼 줄은 고정, 아래 내용만 한 개의 스크롤로 움직인다 */
.nt-card--edit {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 10.5rem);
  min-height: 24rem;
  padding-bottom: 1rem;
}
.nt-card--edit .nt-head {
  flex: none;
}
.nt-card--edit .nt-form {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: scroll;
  padding-right: 0.6rem;
}
.nt-card--edit .nt-form::-webkit-scrollbar {
  width: 16px;
}
.nt-card--edit .nt-form::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 8px;
}
.nt-card--edit .nt-form::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border: 3px solid #f1f5f9;
  border-radius: 8px;
}
.nt-card--edit .nt-form::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}
/* 편집기: 종이 모양 여백 없이 칸을 꽉 채우고, 높이는 고정. 내용이 칸보다 길어질 때만 안쪽 스크롤이 생긴다 */
.nt-editor :deep(.main-container) {
  margin-right: 0;
}
.nt-editor :deep(.editor-container__editor-wrapper) {
  width: 100%;
  height: 26rem;
  min-height: 0;
  max-height: none;
  overflow: auto;
  background: #fff;
}
.nt-editor :deep(.editor-container__editor) {
  margin: 0;
}
/* 빈 곳 어디를 눌러도 입력되게 편집 칸을 끝까지 채운다 */
.nt-editor :deep(.editor-container__editor > div) {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
.nt-editor :deep(.editor-container__editor .ck.ck-editor__editable) {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0.5rem 0.9rem;
  border: 0;
  box-shadow: none;
}
/* 첫 줄 위·마지막 줄 아래의 문단 여백은 없앤다 */
.nt-editor :deep(.ck.ck-editor__editable > :first-child) {
  margin-top: 0;
}
.nt-editor :deep(.ck.ck-editor__editable > :last-child) {
  margin-bottom: 0;
}
.nt-editor :deep(.editor-container__editor-wrapper::-webkit-scrollbar) {
  width: 14px;
}
.nt-editor :deep(.editor-container__editor-wrapper::-webkit-scrollbar-track) {
  background: #f1f5f9;
}
.nt-editor :deep(.editor-container__editor-wrapper::-webkit-scrollbar-thumb) {
  background: #94a3b8;
  border: 3px solid #f1f5f9;
  border-radius: 8px;
}
.nt-sec-title--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.nt-grid {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr) 7.5rem minmax(0, 1fr);
  column-gap: 0.75rem;
  row-gap: 0.6rem;
  align-items: center;
}
.nt-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
}
.nt-field {
  min-width: 0;
  max-width: 26rem;
}
.nt-field--col {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.nt-span2 {
  grid-column: span 2;
}
.nt-span3 {
  grid-column: span 3;
  max-width: none;
}
.nt-title-row {
  display: flex;
  gap: 0.5rem;
}
.nt-type-select {
  flex: none;
  width: 8rem;
}
.nt-range {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.nt-range > .nt-input {
  flex: 1 1 0;
}
.nt-w-date {
  max-width: 11rem;
}
.nt-w-hour {
  max-width: 6rem;
}
.nt-help {
  font-size: 0.8rem;
  color: #64748b;
}
.nt-check {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.9rem;
  white-space: nowrap;
  cursor: pointer;
}
.nt-target {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.4rem;
}
.nt-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  height: 2.1rem;
  padding: 0 0.85rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
}
.nt-chip:hover:not(:disabled) {
  background: #f8fafc;
}
.nt-chip.is-on {
  border-color: #fb923c;
  background: #fff7ed;
  color: #c2410c;
}
.nt-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.nt-chip-count {
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: #f97316;
  color: #fff;
  font-size: 0.75rem;
  line-height: 1.25rem;
  text-align: center;
}
.nt-editor {
  min-width: 0;
}

/* 대화상자 (body 로 Teleport) */
.nt-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.45);
}
.nt-dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100vh - 2rem);
  background: #fff;
  border-radius: 0.75rem;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  color: #0f172a;
}
.nt-dialog--sm {
  max-width: 24rem;
}
.nt-dialog--md {
  max-width: 40rem;
  height: 70vh;
}
.nt-dialog--lg {
  max-width: 64rem;
  height: 72vh;
}
.nt-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 700;
}
.nt-dialog-sub {
  padding: 0.6rem 1rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1d4ed8;
}
.nt-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
}
.nt-dialog-foot {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid #e2e8f0;
}
.nt-dialog-grid {
  flex: 1 1 auto;
  min-height: 0;
  padding: 0.75rem 1rem 1rem;
}
.nt-pick {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 1rem;
  padding: 0.75rem 1rem 1rem;
}
.nt-pick--store {
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
}
.nt-pick-col {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}
.nt-pick-title {
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
}
.nt-pick-title--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.nt-pick-grid {
  flex: 1 1 auto;
  min-height: 0;
}
.nt-pick-move {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
}

@media (max-width: 1024px) {
  .nt-grid {
    grid-template-columns: 6.5rem minmax(0, 1fr);
  }
  .nt-span2,
  .nt-span3 {
    grid-column: span 1;
  }
  .nt-field {
    max-width: none;
  }
  /* 한 줄 배치일 때 안내 문구는 입력 칸 아래(둘째 열)에 */
  .nt-help.nt-span2 {
    grid-column: 2;
  }
}
</style>
