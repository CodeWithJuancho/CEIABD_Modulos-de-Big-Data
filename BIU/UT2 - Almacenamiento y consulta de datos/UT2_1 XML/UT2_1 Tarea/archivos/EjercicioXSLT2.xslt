<?xml version="1.0" encoding="UTF-8"?>
<!-- 2 Lista de ciclos formativos
     Creen una plantilla XSLT que genere un fichero .html con una lista de los 
     nombres de los ciclos formativos existentes en el archivo XML. -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:template match="/">
    <html>
      <h1>Nombre de los ciclos</h1>
      <ul>
        <xsl:apply-templates />
      </ul>
    </html>  
  </xsl:template>
  <xsl:template match="ciclo|curso_especializacion">
    <li><xsl:value-of select="nombre"/></li>
  </xsl:template>
</xsl:stylesheet>