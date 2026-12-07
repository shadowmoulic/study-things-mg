'use strict';

const bankElement = document.getElementById('revisionBank');
const panel = document.getElementById('revisionQuiz');
const progress = document.getElementById('revisionProgress');
const bank = bankElement.textContent.trim().split(/\r?\n/).map(line => {
  const [topic, prompt, correct, ...rest] = line.split('|');
  const explanation = rest.pop();
  return {topic, prompt, correct, options: [correct, ...rest], explanation};
});

let round = [];
let position = 0;
let missed = [];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action, className = 'test-btn') {
  const control = element('button', text, className);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

function start(questions) {
  round = shuffle(questions);
  position = 0;
  missed = [];
  showQuestion();
}

function showQuestion() {
  const question = round[position];
  const heading = element('h3', question.prompt);
  heading.tabIndex = -1;
  const choices = element('div');
  const options = shuffle(question.options).map(option =>
    button(option, () => checkAnswer(option), 'option-btn')
  );
  choices.append(...options);
  progress.textContent = 'Question ' + (position + 1) + ' of ' + round.length + ' · ' + question.topic;
  panel.replaceChildren(heading, choices);
  heading.focus();

  function checkAnswer(selected) {
    if (options[0].disabled) return;
    const correct = selected === question.correct;
    if (!correct) missed.push(question);
    for (const option of options) {
      option.disabled = true;
      if (option.textContent === question.correct) option.classList.add('correct');
      else if (option.textContent === selected) option.classList.add('wrong');
    }
    const feedback = element('div', undefined, 'key-point');
    feedback.tabIndex = -1;
    feedback.append(
      element('strong', correct ? 'You got it!' : 'Keep this one for another look.'),
      element('p', 'Answer — ' + question.correct),
      element('p', question.explanation)
    );
    const last = position + 1 === round.length;
    panel.append(feedback, button(last ? 'See results' : 'Next question', () => {
      position++;
      if (last) showResults();
      else showQuestion();
    }));
    feedback.focus();
  }
}

function showResults() {
  const summary = element('h3', round.length - missed.length + ' of ' + round.length + ' correct');
  summary.tabIndex = -1;
  progress.textContent = 'Round complete';
  panel.replaceChildren(summary);
  if (missed.length) {
    const topics = [...new Set(missed.map(question => question.topic))];
    panel.append(element('p', 'Review focus — ' + topics.join(', '), 'key-point'));
    const list = element('ol', undefined, 'key-point');
    for (const question of missed) {
      const item = element('li');
      item.append(element('strong', question.prompt), element('p', question.correct + ' — ' + question.explanation));
      list.append(item);
    }
    panel.append(list, button('Retry missed questions', () => start(missed)));
  } else {
    panel.append(element('p', 'You got every question in this round right.', 'key-point'));
  }
  panel.append(button('Start all ' + bank.length + ' questions', () => start(bank), 'test-btn secondary'));
  summary.focus();
}

progress.textContent = bank.length + ' questions with an explanation after each answer.';
panel.replaceChildren(button('Start quiz', () => start(bank)));
