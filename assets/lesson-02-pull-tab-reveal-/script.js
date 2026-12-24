/* Add new cards by appending an object to this array. No HTML duplication needed. */
const cardsData = [
  {
    question: "Am I Authorized?",
    prompt: "Do I have permission to perform this specific action?",
    explanation: "Having the technical ability to perform an action doesn't necessarily mean you're authorized to do it. Before proceeding, confirm that the activity falls within your assigned responsibilities and has any required approvals.",
    scenario: "You have the ability to modify another user's access permissions. Does that mean you can make the change whenever someone asks?",
    answer: "Not necessarily. The change must be authorized through the appropriate process."
  },
  {
    question: "Does This Require Privilege?",
    prompt: "Can I accomplish this task without elevated permissions?",
    explanation: "Privileged accounts should be used only for activities that require elevated capabilities. If a task can be completed using your standard account, there is no reason to introduce the additional risk associated with privileged access.",
    scenario: "You need to review a document stored on an approved shared drive. Do you need to use your privileged account?",
    answer: "No. If your standard account has the necessary access, use it."
  },
  {
    question: "Am I Using the Approved Method?",
    prompt: "Am I following established procedures and using authorized tools?",
    explanation: "Even when an action is authorized and requires elevated privileges, it must still be performed using approved methods. Follow established security procedures, change-management requirements, and organizational controls.",
    scenario: "You need to install software on a research workstation. Can you download and install it simply because you have administrative permissions?",
    answer: "No. Follow the organization's approved software installation and change-management procedures."
  }
];

(function () {
  'use strict';
  const container = document.getElementById('cards');
  const explored = new Set();
  const element = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  cardsData.forEach((data, index) => {
    const card = element('article', 'card');
    const question = element('section', 'question');
    const heading = element('h2', '', data.question);
    heading.id = 'question-' + index;
    question.setAttribute('aria-labelledby', heading.id);
    question.append(heading, element('p', '', data.prompt));

    const reveal = element('section', 'reveal');
    reveal.setAttribute('aria-label', 'Explanation and example for ' + data.question);
    const hint = element('div', 'hint', 'Pull or select the tab to reveal more.');
    const pull = element('button', 'pull', '›');
    pull.type = 'button';
    pull.setAttribute('aria-label', 'Reveal explanation for ' + data.question);
    pull.setAttribute('aria-expanded', 'false');
    const details = element('div', 'details');
    details.id = 'details-' + index;
    details.inert = true;
    pull.setAttribute('aria-controls', details.id);
    details.append(element('p', 'explanation', data.explanation));
    const consider = element('button', 'consider', 'Consider this +');
    consider.type = 'button';
    consider.setAttribute('aria-expanded', 'false');
    const example = element('div', 'example');
    example.id = 'example-' + index;
    example.inert = true;
    consider.setAttribute('aria-controls', example.id);
    const inner = element('div', 'example-inner');
    inner.append(element('p', 'scenario', data.scenario));
    const response = element('div', 'response');
    response.append(element('strong', '', 'Responsible response'), element('p', '', data.answer));
    inner.append(response);
    example.append(inner);
    details.append(consider, example);
    reveal.append(hint, pull, details);
    card.append(question, reveal);
    container.append(card);

    let opened = false;
    let exampleOpened = false;
    let startX = null;
    function showDetails() {
      if (opened) return;
      opened = true;
      details.classList.add('is-open');
      details.inert = false;
      pull.setAttribute('aria-expanded', 'true');
      pull.hidden = true;
      hint.hidden = true;
      consider.focus({preventScroll:true});
    }
    function toggleExample() {
      if (!opened) return;
      exampleOpened = !exampleOpened;
      example.classList.toggle('is-open', exampleOpened);
      example.inert = !exampleOpened;
      consider.setAttribute('aria-expanded', String(exampleOpened));
      consider.textContent = exampleOpened ? 'Hide example −' : 'Consider this +';
      if (exampleOpened) {
        explored.add(index);
        if (explored.size === cardsData.length) {
          window.parent.postMessage({type:'complete'}, '*');
        }
      }
    }
    pull.addEventListener('click', showDetails);
    consider.addEventListener('click', toggleExample);
    reveal.addEventListener('touchstart', e => {
      if (!opened && e.touches.length) startX = e.touches[0].clientX;
    }, {passive:true});
    reveal.addEventListener('touchend', e => {
      if (!opened && startX !== null && e.changedTouches.length && e.changedTouches[0].clientX - startX > 45) showDetails();
      startX = null;
    }, {passive:true});
  });
})();
