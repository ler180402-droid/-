const onPortfolioHome = document.body.dataset.page === 'home';
const homeAnchor = fragment => (onPortfolioHome ? '' : 'index.html') + '#' + fragment;

const mainNavigation = document.querySelector('.site-header');
mainNavigation.innerHTML = `
  <div class="header-inner">
    <a class="wordmark" href="${homeAnchor('top')}" aria-label="梁嘉颖，回到首页">
      <span class="monogram" aria-hidden="true">J</span><span>梁嘉颖</span>
    </a>
    <nav aria-label="主导航">
      <a href="${homeAnchor('approach')}">能力</a><a href="${homeAnchor('work')}">作品</a><a href="${homeAnchor('impact')}">成效</a><a href="resume.html">履历</a>
    </nav>
  </div>`;

if (document.body.dataset.page === 'resume') mainNavigation.querySelector('[href="resume.html"]').setAttribute('aria-current','page');

const contact = document.querySelector('.site-footer');
contact.innerHTML = `
  <div class="footer-inner">
    <div class="footer-name"><span>联系方式</span><strong>梁嘉颖</strong></div>
    <address class="footer-contact">
      <div><span>手机</span><a href="tel:+8618948009909">189 4800 9909</a></div>
      <div><span>邮箱</span><a href="mailto:605621803@qq.com">605621803@qq.com</a></div>
    </address>
  </div>`;
