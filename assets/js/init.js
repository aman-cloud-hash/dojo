$(function () {
    // Robustly determine the prefix to the root directory
    var pathSegments = window.location.pathname.split('/').filter(function(s) { return s.length > 0; });
    var rootIndex = -1;
    for (var i = pathSegments.length - 1; i >= 0; i--) {
        if (pathSegments[i].toLowerCase() === 'pani') {
            rootIndex = i;
            break;
        }
    }
    
    var depth = 0;
    if (rootIndex !== -1) {
        depth = (pathSegments.length - 1) - rootIndex;
        // If the last segment is a file (ends in .html or no extension but not a dir), it's at that depth
        // If it's a directory (ends in /), depth is correct.
        if (window.location.pathname.endsWith('.html')) {
            // file is at depth, so parent is depth-1
        }
    }
    
    // Simpler approach: check if we are in 'liquid' folder
    var prefix = window.location.pathname.indexOf('/liquid/') !== -1 ? '../' : '';

    function fixPaths($el) {
        $el.find('img, source, video').each(function() {
            var attrs = ['src', 'srcset', 'data-src', 'data-srcset', 'poster'];
            var self = $(this);
            attrs.forEach(function(attr) {
                var val = self.attr(attr);
                if (val && val.startsWith('/')) {
                    self.attr(attr, prefix + val.substring(1));
                }
            });
        });

        $el.find('a').each(function() {
            var href = $(this).attr('href');
            if (href) {
                // Fix root-relative links
                if (href.startsWith('/')) {
                    href = prefix + href.substring(1);
                }
                
                // Add .html extension to internal links if missing
                if (href !== '#' && 
                    !href.startsWith('javascript:') && 
                    !href.startsWith('http') && 
                    !href.startsWith('mailto:') && 
                    !href.startsWith('tel:') &&
                    !href.includes('.') && 
                    !href.includes('#')) {
                    
                    // Handle query parameters
                    if (href.includes('?')) {
                        var parts = href.split('?');
                        href = parts[0] + '.html?' + parts[1];
                    } else {
                        href = href + '.html';
                    }
                }
                
                // Special case for root '/'
                if (href === prefix || href === '') {
                    href = prefix + 'index.html';
                }

                $(this).attr('href', href);
            }
        });
    }

    // Load Header
    $('#header').load(prefix + 'header.html', function() {
        fixPaths($('#header'));
        // Trigger any header-specific JS initialization here if needed
    });

    // Load Footer
    $('#footer').load(prefix + 'footer.html', function() {
        fixPaths($('#footer'));
    });

    // Also fix paths in the main body (already on the page)
    fixPaths($('body > *:not(#header):not(#footer)'));
});

