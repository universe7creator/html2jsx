module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { html, options = {} } = req.body;

    if (!html || typeof html !== 'string') {
      return res.status(400).json({ error: 'HTML content required' });
    }

    // HTML to JSX conversion
    let jsx = html;

    // Attribute mappings
    const attributeMap = {
      'class=': 'className=',
      'for=': 'htmlFor=',
      'tabindex=': 'tabIndex=',
      'readonly=': 'readOnly=',
      'maxlength=': 'maxLength=',
      'minlength=': 'minLength=',
      'contenteditable=': 'contentEditable=',
      'crossorigin=': 'crossOrigin=',
      'spellcheck=': 'spellCheck=',
      'autocapitalize=': 'autoCapitalize=',
      'autocomplete=': 'autoComplete=',
      'autocorrect=': 'autoCorrect=',
      'autofocus=': 'autoFocus=',
      'srcset=': 'srcSet=',
      'sizes=': 'sizes=',
      'usemap=': 'useMap=',
      'frameborder=': 'frameBorder=',
      'allowfullscreen=': 'allowFullScreen=',
      'allowtransparency=': 'allowTransparency=',
      'cellpadding=': 'cellPadding=',
      'cellspacing=': 'cellSpacing=',
      'colspan=': 'colSpan=',
      'rowspan=': 'rowSpan=',
      'datetime=': 'dateTime=',
      'formaction=': 'formAction=',
      'formenctype=': 'formEncType=',
      'formmethod=': 'formMethod=',
      'formnovalidate=': 'formNoValidate=',
      'formtarget=': 'formTarget=',
      'inputmode=': 'inputMode=',
      'ismap=': 'isMap=',
      'itemscope=': 'itemScope=',
      'itemtype=': 'itemType=',
      'itemprop=': 'itemProp=',
      'itemid=': 'itemID=',
      'itemref=': 'itemRef=',
      'radiogroup=': 'radioGroup=',
      'referrerpolicy=': 'referrerPolicy=',
      'nohref=': 'noHref=',
    };

    // Apply attribute transformations
    for (const [htmlAttr, jsxAttr] of Object.entries(attributeMap)) {
      const regex = new RegExp(htmlAttr, 'gi');
      jsx = jsx.replace(regex, jsxAttr);
    }

    // Handle checked and value attributes for inputs
    jsx = jsx.replace(/checked=/g, 'defaultChecked=');
    jsx = jsx.replace(/value=/g, 'defaultValue=');

    // Self-closing tags
    const selfClosing = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'];
    selfClosing.forEach(tag => {
      const regex = new RegExp(`<${tag}([^>]*)>`, 'gi');
      jsx = jsx.replace(regex, (match, attrs) => {
        // Don't add slash if already present
        if (attrs.trim().endsWith('/')) {
          return `<${tag}${attrs}>`;
        }
        return `<${tag}${attrs} />`;
      });
    });

    // Style object conversion if requested
    if (options.convertStyles) {
      jsx = jsx.replace(/style="([^"]*)"/g, (match, styles) => {
        const styleObj = {};
        styles.split(';').forEach(style => {
          const [prop, value] = style.split(':').map(s => s.trim());
          if (prop && value) {
            // Convert CSS property to camelCase
            const camelProp = prop.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
            styleObj[camelProp] = value;
          }
        });
        return `style={${JSON.stringify(styleObj).replace(/"/g, "'")}}`;
      });
    }

    return res.status(200).json({
      success: true,
      jsx,
      originalLength: html.length,
      convertedLength: jsx.length
    });
  } catch (error) {
    console.error('[ERROR] HTML to JSX conversion:', error);
    return res.status(500).json({ error: 'Conversion failed', details: error.message });
  }
};
