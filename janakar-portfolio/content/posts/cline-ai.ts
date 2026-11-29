import type { Post } from '../types'

const post: Post = {
  slug: 'cline',
  kind: 'project',
  title: 'CliNe',
  headline: 'Checking headlines for clickbait before you fall for the hook.',
  date: '27 August, 2023',
  listDate: '27/08 / 2023',
  summary:
    'A Manifest V3 Chrome extension backed by a 17,057-parameter LSTM and Flask API that scores news headlines in the browser.',
  hero: {
    colors: ['#9fc2f5', '#c9dcf9', '#6a9ff0', '#e6effc'],
    accent: '#2f7bf0',
    logo: '/projects/cline-ai/logo.png',
    demo: 'cline-hero',
    intro: 'cline-install',
  },
  meta: [
    {
      label: 'Collaborators',
      items: [{ text: 'Abhi Prajapati' }],
    },
    { label: 'Timeline', items: [{ text: 'May – August 2023' }] },
    {
      label: 'Scope',
      items: [
        { text: 'Machine Learning' },
        { text: 'Chrome Extension' },
        { text: 'Backend API' },
      ],
    },
  ],
  sections: [
    {
      id: 'overview',
      title: 'Can your browser flag clickbait before you trust the headline?',
      nav: 'Overview',
      label: 'Overview',
      blocks: [
        {
          type: 'p',
          text: 'News feeds reward curiosity gaps over clarity. I built CliNe with Abhi Prajapati to give readers a fast second opinion inside the tab, without copying links into another site or running heavy client-side inference.',
        },
        {
          type: 'demo',
          id: 'cline-pipeline',
          alt: 'One headline, "You Won\'t Believe What This City Just Banned!", is lowercased and split into eight tokens, each with its vocabulary number. Each token gets a vector, an LSTM reads them one word at a time, max pooling keeps 32 values, and a sigmoid gives a score of 0.9982, so the last frame reads Clickbait.',
          caption: 'The shipped model on one made-up headline. Every value shown is read from the model.',
        },
        {
          type: 'points',
          items: [
            {
              title: 'Model',
              text: 'A single-layer Keras LSTM over frozen 100-dimensional GloVe vectors. It reaches 97.28% test accuracy at the saved checkpoint.^[1]',
            },
            {
              title: 'API',
              text: 'A lightweight Flask service on [Render](https://render.com) serving `POST /predict` from CPU memory in roughly 65 ms once warm.',
            },
            {
              title: 'Extension',
              text: 'A Manifest V3 extension that reads the first `<h1>` on news articles and shows the verdict in a native browser dialog.',
            },
          ],
        },
      ],
    },
    {
      id: 'solution',
      title: 'A switch in the toolbar and a check on every article.',
      nav: 'Solution',
      label: 'Solution',
      blocks: [
        {
          type: 'p',
          text: 'Once CliNe is on, it checks each article when the page loads. It reads the main headline, sends it to the model, and shows the verdict. It draws nothing on the page itself, because publisher layouts vary too much for injected elements to hold up.',
        },
        {
          type: 'p',
          text: 'The identity follows the same logic: one electric blue (`#2f7bf0`), a geometric mascot, and monospace metadata, so the popup reads as a small utility.',
        },
        {
          type: 'image',
          src: '/projects/cline-ai/frames.png',
          alt: 'Figma design workspace showing the CliNe mascot logo iterations, popup layout, and annotated test screenshots.',
          caption: 'Figma frames: mascot options, the popup layout, and browser checks.',
        },
        {
          type: 'image',
          src: '/projects/cline-ai/banner.png',
          alt: 'CliNe Chrome Extension promotional banner featuring the blue smiling mascot logo on a light grid background.',
        },
      ],
    },
    {
      id: 'core-flows',
      title: 'From a page load to a dialog box.',
      nav: 'Core Flows',
      label: 'Core Flows',
      blocks: [
        {
          type: 'p',
          text: 'The path behind the toggle is short. The content script reads the first `<h1>`, posts it to `/predict`, and the response picks the dialog the reader sees.',
        },
        {
          type: 'flow',
          title: 'Setup in the popup',
          text: 'The 300x450 popup has one main button, saved with `chrome.storage.sync`. It also warns that the free-tier API can take a while to wake up.',
          src: '/projects/cline-ai/popup-setup.png',
          alt: 'The CliNe popup open from the Chrome toolbar on a new tab page, showing the welcome text, usage instructions, a warning about the free-tier API, and the Enable button.',
        },
      ],
    },
    {
      id: 'research',
      title: 'Clickbait gives itself away in phrases.',
      nav: 'Research',
      label: 'Research',
      blocks: [
        {
          type: 'p',
          text: 'Across 32,000 labeled Kaggle headlines (16,001 factual and 15,999 clickbait, averaging 8.7 words), isolated words barely separate the two classes. Words like "the", "you", "in", and "to" sit near the top of both distributions.',
        },
        {
          type: 'p',
          text: 'Clickbait leans on repeated multi-word phrases. In our exploratory counts on the clickbait split, "Are You" appeared 757 times, "Based On Your" 440 times, "Will Make You" 243 times, and "Based On Your Zodiac" 214 times. Those counts ruled out bag-of-words baselines and pointed toward sequence models.',
        },
        {
          type: 'image',
          src: '/projects/cline-ai/ngram-signal.svg',
          alt: 'Common single words such as the, you, in and to appear in both classes. Below, clickbait phrases as bars drawn to their counts in clickbait headlines: Are You 757, Based On Your 440, Will Make You 243 and Based On Your Zodiac 214.',
          caption: 'The phrase counts moved the design from single-word features to an LSTM.',
        },
      ],
    },
    {
      id: 'form-factors',
      title: 'Keeping TensorFlow out of the extension.',
      nav: 'Exploring Form Factors',
      label: 'Exploring Form Factors',
      blocks: [
        {
          type: 'p',
          text: 'Shipping TensorFlow inside a browser extension would add megabytes of weights to every install. Putting inference behind Flask let us freeze a 5,000-word `GloVe.6B.100d` embedding matrix (500,000 fixed weights) and train only the recurrent head: an `LSTM(32)` layer, `GlobalMaxPooling1D`, `Dropout(0.2)`, and a sigmoid output unit.',
        },
        {
          type: 'image',
          src: '/projects/cline-ai/system-architecture.svg',
          alt: 'Architecture diagram. In the Chrome extension, popup.js saves the Enable switch to storage.sync, and content.js reads the <h1> of the news page. Only the headline goes to the Flask API on Render as POST /predict. The tokenizer pads it to 20 tokens, 9 words and 11 padding. Inside model8_10.h5, frozen GloVe 100d vectors feed an LSTM with 32 units, max pooling and a sigmoid score. The response {"label": "clickbait"} returns to content.js.',
          caption: 'The extension stores one flag in `chrome.storage.sync` and sends only the headline text.',
        },
        {
          type: 'demo',
          id: 'cline-api',
          alt: 'Interactive terminal scene showing POST requests to /predict returning clickbait and not clickbait JSON responses.',
          caption: 'Because `/predict` is a plain JSON contract, the model can change without touching the extension.',
        },
      ],
    },
    {
      id: 'prototyping',
      title: 'Held-out headlines first, then real articles.',
      nav: 'Prototyping and Testing',
      label: 'Prototyping and Testing',
      blocks: [
        {
          type: 'metrics',
          items: [
            {
              value: '97.28%',
              label: 'Checkpoint accuracy',
              detail: '6,226 of 6,400 test headlines correct. 97.02% at the epoch 19 stop.',
            },
            {
              value: '17,057',
              label: 'Trainable parameters',
              detail: 'Out of 517,057 total weights, with frozen 100d GloVe embeddings.',
            },
            {
              value: '~65 ms',
              label: 'Warm CPU inference',
              detail: 'Measured locally on Flask + model8_10.h5 with max_len=20.',
            },
          ],
        },
        {
          type: 'p',
          text: 'The model got 6,226 of 6,400 held-out headlines right. The misses split evenly: 87 false alarms and 87 missed clickbait. Both kinds cluster around listicle headlines, the same weak spot the Wirecutter check below shows.',
        },
        {
          type: 'h3',
          text: 'Two live checks, including a known weak spot',
        },
        {
          type: 'split',
          title: 'Factual news clears cleanly',
          text: 'On a live India Today crime report, `content.js` reads the `<h1>`, gets `p = 0.0020`, and answers: "CliNe says... Not Clickbait, Happy Browsing!"',
          src: '/projects/cline-ai/extension-ss.png',
          alt: 'CliNe Chrome dialog on an India Today article reading CliNe says Not Clickbait, Happy Browsing!',
        },
        {
          type: 'split',
          title: 'Where superlative framing trips the classifier',
          text: 'Running CliNe on Wirecutter\'s "The Best Noise-Cancelling Headphones" gives `p = 0.9810`. Listicle phrasing such as "The Best..." overlaps with viral listicles in the training data, which marks the limit of headline-only scoring.',
          src: '/projects/cline-ai/live-check-wirecutter.png',
          alt: 'Designed frame of a New York Times Wirecutter headphone review with a CliNe Chrome dialog reading CliNe says Clickbait, Be Aware!, and a note that the popup shows in the browser.',
        },
      ],
    },
    {
      id: 'inference-engineering',
      title: 'Cutting LSTM inference to 20 tokens on a free CPU.',
      nav: 'Inference Engineering',
      label: 'Inference Engineering',
      blocks: [
        {
          type: 'quote',
          text: '"How do you serve a TensorFlow LSTM on a free CPU container without 10-second inference or broken news layouts?"',
        },
        {
          type: 'p',
          text: 'The model was trained in a notebook with no latency budget and then had to serve requests from a free CPU container. The biggest cost was sequence length. The notebook padded every headline to `maxlen = 500` tokens. Headlines average 8.7 words, so about 98% of those 500 tokens were padding the LSTM still had to process. The deployed Flask service (`CliNe_API/app.py`) uses `max_len = 20` instead, which matches the `(None, 20, 100)` input shape of the frozen 100d GloVe embeddings and cuts sequential steps by 25x.',
        },
        {
          type: 'image',
          src: '/projects/cline-ai/decision-sequence.svg',
          alt: 'Sequence length comparison: the training notebook pads each headline to 500 tokens, with 9 real tokens circled, while the Flask API pads to 20 tokens.',
          caption: 'Serving uses 20 tokens, and warm CPU inference measures about 65 ms.',
        },
        {
          type: 'points',
          items: [
            {
              title: 'Cold starts cost up to 120 seconds',
              text: 'Render\'s free tier spins down when idle, so the extension warns readers to allow up to 120 seconds on the very first request. Warm requests are the 65 ms case above.^[2]',
            },
            {
              title: 'No inference calls on feed pages',
              text: 'Manifest V3 `exclude_matches` skips Google, YouTube, Instagram, Facebook, Twitter, and WhatsApp Web, where an `<h1>` labels a feed item instead of an article. Those pages never send a request to the API.',
            },
            {
              title: 'One request, one verdict',
              text: 'The extension sends the `<h1>` text to the API and shows the result with `window.alert()`. A native alert works on any domain without fighting publisher stylesheets.',
            },
          ],
        },
      ],
    },
    {
      id: 'reflection',
      title: 'What building and auditing CliNe taught me.',
      nav: 'Reflection',
      label: 'Reflection',
      blocks: [
        {
          type: 'points',
          items: [
            {
              title: 'Padding was the biggest serving win.',
              text: 'Cutting padding from 500 tokens to 20 gave the largest serving gain, and headline accuracy held.',
            },
            {
              title: 'Headlines alone cannot judge journalism.',
              text: 'Review guides like Wirecutter borrow listicle syntax ("The Best...") legitimately. Pairing headline cues with body-text entropy would cut false alarms.',
            },
            {
              title: 'Checks should not wait for a reload.',
              text: '`popup.js` still has a commented-out `chrome.scripting.executeScript` hook. Running inspection on the current tab and adding a "report miss" button is the next step I would take.',
            },
          ],
        },
      ],
    },
    {
      id: 'references',
      title: 'Code for you!',
      nav: 'Code',
      label: 'Code',
      blocks: [
        {
          type: 'repos',
          items: [
            {
              title: 'Chrome extension',
              text: 'The manifest, popup, and content script.',
              href: 'https://github.com/Janakarpatel/CliNe.AI_Chrome-Extension',
            },
            {
              title: 'Flask API',
              text: 'The model service behind `POST /predict`.',
              href: 'https://github.com/Janakarpatel/CliNe_API',
            },
            {
              title: 'Chrome Web Store',
              text: 'Install CliNe from the store.',
              href: 'https://chromewebstore.google.com/detail/cline-clickbait-news-dete/bcbooidlhpmjncblopcnechegopiamil',
              cta: 'View on Chrome Web Store',
            },
          ],
        },
      ],
    },
  ],
  footnotes: [
    {
      id: '1',
      text: 'EarlyStopping stopped training at epoch 19 of 35 (97.02% test accuracy, 0.0931 loss). Restoring the best validation checkpoint (`weights_10.h5`) scored 97.28% (6,226 / 6,400) in the test confusion matrix.',
    },
    {
      id: '2',
      text: 'In the public extension source, `content.js` ships with a `https://127.0.0.1` placeholder, so local or self-hosted Flask API instances can be pointed to directly without hardcoded cloud URLs.',
    },
  ],
}

export default post
