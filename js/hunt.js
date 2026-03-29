// ================================================================
// HUNTFRAMEWORK — D3 v3 Collapsible Tree
// Puerto de arf.js del OSINT Framework con mejoras:
//   - Datos desde data/hunt.json
//   - Altura dinámica según nodos visibles
//   - goHack() toggle tema (oscuro default, claro con body.light-Mode)
//   - Margen izquierdo 200px (nombres de categoría largos)
//   - Espaciado horizontal 200px/nivel
// ================================================================

var margin   = { top: 20, right: 200, bottom: 20, left: 220 },
    width    = 1280 - margin.right - margin.left,
    height   = 800  - margin.top  - margin.bottom,
    i        = 0,
    duration = 1250,
    root;

// Layout de árbol
var tree = d3.layout.tree()
    .size([height, width]);

// Generador de paths diagonales (árbol horizontal: x/y invertidos)
var diagonal = d3.svg.diagonal()
    .projection(function(d) { return [d.y, d.x]; });

// SVG principal
var svgRoot = d3.select("#body").append("svg:svg")
    .attr("width",  width  + margin.left + margin.right)
    .attr("height", height + margin.top  + margin.bottom);

var svg = svgRoot.append("svg:g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

// ---- CARGA DE DATOS ----
d3.json("data/hunt.json", function(error, json) {
  if (error) {
    console.error("Error cargando hunt.json:", error);
    return;
  }

  root    = json;
  root.x0 = height / 2;
  root.y0 = 0;

  // Colapsar todo excepto el nivel raíz
  function collapse(d) {
    if (d.children) {
      d._children = d.children;
      d._children.forEach(collapse);
      d.children = null;
    }
  }

  root.children.forEach(collapse);
  update(root);
});

// ---- FUNCIÓN UPDATE ----
function update(source) {

  // Calcular nodos con el layout actual
  var nodes = tree.nodes(root).reverse();

  // Altura dinámica: 42px por nodo visible, mínimo 600px
  var newHeight = Math.max(nodes.length * 42, 600);
  tree.size([newHeight, width]);
  nodes = tree.nodes(root).reverse();

  // Redimensionar SVG: expandir inmediato, contraer tras la transición
  var currentHeight = parseInt(svgRoot.attr("height")) - margin.top - margin.bottom;
  if (newHeight >= currentHeight) {
    svgRoot.attr("height", newHeight + margin.top + margin.bottom);
  } else {
    setTimeout(function() {
      svgRoot.attr("height", newHeight + margin.top + margin.bottom);
    }, duration);
  }

  // Espaciado horizontal fijo: 230px por nivel de profundidad
  nodes.forEach(function(d) { d.y = d.depth * 230; });

  // ---- NODOS ----
  var node = svg.selectAll("g.node")
      .data(nodes, function(d) { return d.id || (d.id = ++i); });

  // Entrada: nuevos nodos parten de la posición anterior del padre
  var nodeEnter = node.enter().append("svg:g")
      .attr("class", function(d) {
        var cls = "node";
        if (d.type === "url") cls += " url-node";
        if (d.depth === 0)    cls += " root-node";
        return cls;
      })
      .attr("transform", function(d) {
        return "translate(" + source.y0 + "," + source.x0 + ")";
      })
      .on("click", function(d) {
        toggle(d);
        update(d);
      });

  // Círculo indicador
  nodeEnter.append("svg:circle")
      .attr("r", 1e-6)
      .attr("class", function(d) { return d._children ? "collapsed" : ""; })
      .style("fill", function(d) {
        return d._children ? "var(--node-collapsed)" : "var(--node-fill)";
      });

  // Enlace <a> + texto (URL nodes abren en nueva pestaña; folders no tienen href)
  nodeEnter.append("svg:a")
      .attr("target", "_blank")
      .attr("xlink:href", function(d) { return d.url || null; })
    .append("svg:text")
      .attr("x",           function(d) { return d.children || d._children ? -13 : 13; })
      .attr("dy",          ".35em")
      .attr("text-anchor", function(d) { return d.children || d._children ? "end" : "start"; })
      .text(function(d) { return d.name; })
      .style("fill-opacity", 1e-6);

  // Tooltip nativo del navegador
  nodeEnter.append("svg:title")
      .text(function(d) { return d.description || d.name; });

  // Transición: mover nodos existentes a nueva posición
  var nodeUpdate = node.transition()
      .duration(duration)
      .attr("transform", function(d) {
        return "translate(" + d.y + "," + d.x + ")";
      });

  nodeUpdate.select("circle")
      .attr("r", 6)
      .attr("class", function(d) { return d._children ? "collapsed" : ""; })
      .style("fill", function(d) {
        return d._children ? "var(--node-collapsed)" : "var(--node-fill)";
      });

  nodeUpdate.select("text")
      .style("fill-opacity", 1)
      .attr("x",           function(d) { return d.children || d._children ? -13 : 13; })
      .attr("text-anchor", function(d) { return d.children || d._children ? "end" : "start"; });

  // Salida: nodos que desaparecen regresan a la posición actual del padre
  var nodeExit = node.exit().transition()
      .duration(duration)
      .attr("transform", function(d) {
        return "translate(" + source.y + "," + source.x + ")";
      })
      .remove();

  nodeExit.select("circle")
      .attr("r", 1e-6);

  nodeExit.select("text")
      .style("fill-opacity", 1e-6);

  // ---- LINKS ----
  var link = svg.selectAll("path.link")
      .data(tree.links(nodes), function(d) { return d.target.id; });

  // Entrada: nuevos links parten colapsados en la posición anterior del padre
  link.enter().insert("svg:path", "g")
      .attr("class", "link")
      .attr("d", function(d) {
        var o = { x: source.x0, y: source.y0 };
        return diagonal({ source: o, target: o });
      })
    .transition()
      .duration(duration)
      .attr("d", diagonal);

  // Actualización: transición a nueva posición
  link.transition()
      .duration(duration)
      .attr("d", diagonal);

  // Salida: links que desaparecen convergen en la posición actual del padre
  link.exit().transition()
      .duration(duration)
      .attr("d", function(d) {
        var o = { x: source.x, y: source.y };
        return diagonal({ source: o, target: o });
      })
      .remove();

  // Guardar posiciones para la siguiente transición
  nodes.forEach(function(d) {
    d.x0 = d.x;
    d.y0 = d.y;
  });
}

// ---- TOGGLE EXPANDIR / COLAPSAR ----
function toggle(d) {
  if (d.children) {
    d._children = d.children;
    d.children   = null;
  } else {
    d.children  = d._children;
    d._children = null;
  }
}

// ---- TOGGLE TEMAS ----
// Hinterlands dark (default) ↔ Bliss light
// Icono sol  = modo oscuro activo  → click va a claro
// Icono luna = modo claro activo   → click va a oscuro
var ICON_SUN  = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><line x1="8" y1="1" x2="8" y2="3"/><line x1="8" y1="13" x2="8" y2="15"/><line x1="1" y1="8" x2="3" y2="8"/><line x1="13" y1="8" x2="15" y2="8"/><line x1="3.34" y1="3.34" x2="4.76" y2="4.76"/><line x1="11.24" y1="11.24" x2="12.66" y2="12.66"/><line x1="12.66" y1="3.34" x2="11.24" y2="4.76"/><line x1="4.76" y1="11.24" x2="3.34" y2="12.66"/></svg>';
var ICON_MOON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 11A6 6 0 0 1 5 3a5 5 0 1 0 8 8z"/></svg>';

// Aplicar tema guardado al arrancar
(function() {
  var saved = localStorage.getItem('huntframework-theme');
  var btn   = document.getElementById('theme-toggle');
  if (saved === 'light') {
    document.body.setAttribute('data-theme', 'light');
    if (btn) btn.innerHTML = ICON_MOON;
  }
})();

function goHack() {
  var body    = document.body;
  var btn     = document.getElementById('theme-toggle');
  var isLight = body.getAttribute('data-theme') === 'light';

  if (isLight) {
    body.removeAttribute('data-theme');
    localStorage.setItem('huntframework-theme', 'dark');
    btn.innerHTML = ICON_SUN;
  } else {
    body.setAttribute('data-theme', 'light');
    localStorage.setItem('huntframework-theme', 'light');
    btn.innerHTML = ICON_MOON;
  }
}
